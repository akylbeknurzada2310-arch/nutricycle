
import React, { useState, useEffect, useMemo } from 'react';
import { UserProfile, Recommendation, CycleData, WeatherData, View, UserData, Meal, Language, FoodAnalysis } from './types';
import { generateRecommendation } from './geminiService';
import { calculatePhase } from './utils/cycleCalculator';
import RecommendationView from './components/RecommendationView';
import Sidebar from './components/Sidebar';
import CalendarSection from './components/CalendarSection';
import ProfileSection from './components/ProfileSection';
import LabsSection from './components/LabsSection';
import ShoppingList from './components/ShoppingList';
import AuthScreen from './components/AuthScreen';
import UserForm from './components/UserForm';
import MealModal from './components/MealModal';
import FoodScanModal from './components/FoodScanModal';
import { Sparkles, Mic, ShoppingBasket, AlertCircle, Settings2, CalendarDays, UtensilsCrossed, Camera, ListFilter } from 'lucide-react';

const translations = {
  ru: {
    hello: "Здравствуй",
    weight: "Ваш вес",
    goal: "Цель",
    params: "Параметры меню",
    duration: "Длительность",
    meals: "Приемов пищи",
    fridgeMode: "Режим рациона",
    useFridge: "Холодильник",
    freeMenu: "Свободное меню",
    voice: "Дневник (голос)",
    scanFood: "Сканировать еду",
    placeholderVoice: "Что ели сегодня?",
    productsAtHome: "Продукты в холодильнике",
    placeholderFridge: "Список продуктов через запятую...",
    generating: "Генерируем...",
    createPlan: "Создать рацион",
    days: "дн.",
    kg: "кг",
    guest: "Гость",
    error: "Ошибка при генерации. Попробуйте еще раз.",
    goal_maintenance: "Поддержание",
    goal_deficit: "Дефицит",
    goal_recovery: "Восстановление",
    goal_growth: "Набор массы",
    goal_illness_recovery: "После болезни"
  },
  en: {
    hello: "Hello",
    weight: "Weight",
    goal: "Goal",
    params: "Menu Parameters",
    duration: "Duration",
    meals: "Meals per day",
    fridgeMode: "Dietary Mode",
    useFridge: "Fridge",
    freeMenu: "Free Menu",
    voice: "Diary (Voice)",
    scanFood: "Scan Food",
    placeholderVoice: "What did you eat today?",
    productsAtHome: "Fridge Items",
    placeholderFridge: "Ingredients list...",
    generating: "Generating...",
    createPlan: "Create Plan",
    days: "days",
    kg: "kg",
    guest: "Guest",
    error: "Generation error. Please try again.",
    goal_maintenance: "Maintenance",
    goal_deficit: "Deficit",
    goal_recovery: "Recovery",
    goal_growth: "Muscle Growth",
    goal_illness_recovery: "Illness Recovery"
  },
  ky: {
    hello: "Салам",
    weight: "Сиздин салмагыңыз",
    goal: "Максат",
    params: "Меню параметрлери",
    duration: "Узактыгы",
    meals: "Тамактануу саны",
    fridgeMode: "Рацион режими",
    useFridge: "Муздаткыч",
    freeMenu: "Эркин меню",
    voice: "Күндөлүк (үн)",
    scanFood: "Тамакты сканерлөө",
    placeholderVoice: "Бүгүн эмне жедиңиз?",
    productsAtHome: "Муздаткычтагы азыктар",
    placeholderFridge: "Азыктардын тизмеси...",
    generating: "Даярдалууда...",
    createPlan: "Рацион түзүү",
    days: "күн",
    kg: "кг",
    guest: "Конок",
    error: "Ката кетти. Кайра аракет кылыңыз.",
    goal_maintenance: "Кармоо",
    goal_deficit: "Дефицит",
    goal_recovery: "Калыбына келтирүү",
    goal_growth: "Салмак кошуу",
    goal_illness_recovery: "Оорудан кийин"
  }
};

const App: React.FC = () => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('nutricycle_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) { return null; }
  });

  const [onboardingComplete, setOnboardingComplete] = useState<boolean>(() => {
    const savedUser = localStorage.getItem('nutricycle_user');
    if (!savedUser) return false;
    const parsed = JSON.parse(savedUser);
    return !!parsed.onboardingComplete;
  });

  const [language, setLanguage] = useState<Language>(() => {
    return (user?.language) || 'ru';
  });

  const t = useMemo(() => translations[language], [language]);

  const [cycle, setCycle] = useState<CycleData>(() => {
    try {
      const saved = localStorage.getItem('nutricycle_cycle');
      if (saved) return JSON.parse(saved);
      if (user) return { periodDays: [user.lastPeriodDate], cycleLength: user.cycleLength, periodLength: user.periodLength };
      return { periodDays: [], cycleLength: 28, periodLength: 5 };
    } catch (e) { return { periodDays: [], cycleLength: 28, periodLength: 5 }; }
  });

  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [scanningFood, setScanningFood] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [planDays, setPlanDays] = useState(1);
  const [mealsCount, setMealsCount] = useState(3);
  const [useFridge, setUseFridge] = useState(true);

  const [isRecording, setIsRecording] = useState(false);
  const [userInput, setUserInput] = useState("");
  const [fridgeContents, setFridgeContents] = useState("");

  useEffect(() => {
    if (user) {
      const updatedUser = { ...user, language };
      localStorage.setItem('nutricycle_user', JSON.stringify(updatedUser));
      fetchWeather();
    }
  }, [user, language]);

  useEffect(() => {
    localStorage.setItem('nutricycle_cycle', JSON.stringify(cycle));
  }, [cycle]);

  const fetchWeather = async () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const { latitude, longitude } = pos.coords;
        const resp = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
        const data = await resp.json();
        setWeather({ temp: data.current_weather.temperature, description: "OK", city: user?.city || "Bishkek" });
      } catch (e) { setWeather({ temp: 15, description: "Clear", city: user?.city || "Bishkek" }); }
    }, () => setWeather({ temp: 15, description: "Clear", city: user?.city || "Bishkek" }));
  };

  const handleOnboardingSubmit = (data: UserData) => {
    const fullProfile: UserProfile = {
      id: user?.id || Math.random().toString(36).substr(2, 9),
      name: data.name || user?.name || t.guest,
      email: data.email || user?.email || "",
      age: data.age || 30,
      height: data.height || 165,
      weight: data.weight || 60,
      goal: data.goal || 'maintenance',
      lifeStage: data.lifeStage || 'cycle',
      country: data.country || "Kyrgyzstan",
      city: data.city || "Bishkek",
      activityLevel: data.activityLevel || "Moderate",
      sportFrequency: "2-3 times/week",
      sleepHours: data.sleepHours || 8,
      allergies: data.allergies || [],
      dislikedFoods: data.dislikedFoods || [],
      favoriteFoods: data.favoriteFoods || [],
      cycleLength: data.cycleLength || 28,
      periodLength: data.periodLength || 5,
      lastPeriodDate: data.lastPeriodDate || new Date().toISOString().split('T')[0],
      onboardingComplete: true,
      priceHistory: user?.priceHistory || [],
      language: language
    };
    setUser(fullProfile);
    setCycle({ periodDays: [fullProfile.lastPeriodDate], cycleLength: fullProfile.cycleLength, periodLength: fullProfile.periodLength });
    setOnboardingComplete(true);
  };

  const startVoiceInput = () => {
    const Recognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = language === 'ru' ? 'ru-RU' : language === 'ky' ? 'ru-RU' : 'en-US';
    recognition.onstart = () => setIsRecording(true);
    recognition.onresult = (e: any) => setUserInput(e.results[0][0].transcript);
    recognition.onend = () => setIsRecording(false);
    recognition.start();
  };

  const getDailyPlan = async (feedback: string = "") => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const lastPeriodStart = cycle.periodDays.length > 0 
        ? [...cycle.periodDays].sort().reverse()[0] 
        : user.lastPeriodDate;
      const phaseData = calculatePhase(lastPeriodStart, cycle.cycleLength);
      
      const res = await generateRecommendation(
        user, 
        { ...phaseData, description: "Personal nutrition plan" }, 
        weather, 
        userInput, 
        fridgeContents,
        { days: planDays, mealsPerDay: mealsCount, useFridge },
        feedback,
        language
      );
      setRecommendation(res);
    } catch (e: any) {
      console.error(e);
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const localizedGoal = useMemo(() => {
    if (!user) return "";
    const key = `goal_${user.goal}` as keyof typeof t;
    return t[key] || user.goal;
  }, [user, t]);

  if (!user) return <AuthScreen onLogin={(u) => {
    const saved = localStorage.getItem('nutricycle_user');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.email === u.email) {
         setUser(parsed);
         setLanguage(parsed.language || 'ru');
         setOnboardingComplete(parsed.onboardingComplete);
         return;
      }
    }
    setUser({...u} as UserProfile);
  }} />;
  
  if (!onboardingComplete) return <div className="min-h-screen gradient-bg p-6 flex items-center justify-center"><div className="max-w-4xl w-full"><UserForm onSubmit={handleOnboardingSubmit} /></div></div>;

  return (
    <div className="flex min-h-screen bg-[#fdfbf7] text-stone-900">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        onLogout={() => { setUser(null); localStorage.clear(); }} 
        language={language}
        setLanguage={setLanguage}
      />
      
      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
        {currentView === 'dashboard' && (
          <div className="max-w-4xl mx-auto space-y-8">
            <header className="flex justify-between items-center">
              <div>
                <h1 className="text-4xl font-bold italic mb-1">{t.hello}, {user.name}</h1>
                <p className="text-stone-500 font-medium italic uppercase tracking-widest text-[10px]">{t.weight}: {user.weight}{t.kg} | {t.goal}: {localizedGoal}</p>
              </div>
            </header>

            {error && <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex items-center gap-3 text-red-700 text-sm"><AlertCircle size={20} /> {error}</div>}

            <div className="bg-white p-8 rounded-[40px] border border-stone-200 shadow-sm space-y-6">
              <h3 className="text-xl font-bold flex items-center gap-2 italic"><Settings2 size={20} className="text-emerald-600" /> {t.params}</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-400 uppercase">{t.duration}</label>
                  <div className="flex bg-stone-50 p-1 rounded-2xl border border-stone-100">
                    {[1, 3, 7].map(d => (
                      <button key={d} onClick={() => setPlanDays(d)} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${planDays === d ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-400'}`}>
                        {d} {t.days}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-400 uppercase">{t.meals}</label>
                  <div className="flex bg-stone-50 p-1 rounded-2xl border border-stone-100">
                    {[2, 3, 4, 5].map(m => (
                      <button key={m} onClick={() => setMealsCount(m)} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${mealsCount === m ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-400'}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-widest flex items-center gap-1"><ListFilter size={12}/> {t.fridgeMode}</label>
                  <div className="flex bg-stone-50 p-1 rounded-2xl border border-stone-100">
                    <button onClick={() => setUseFridge(true)} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${useFridge ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-400'}`}>
                      {t.useFridge}
                    </button>
                    <button onClick={() => setUseFridge(false)} className={`flex-1 py-2 text-xs font-bold rounded-xl transition-all ${!useFridge ? 'bg-emerald-600 text-white shadow-md' : 'text-stone-400'}`}>
                      {t.freeMenu}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-[32px] border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-stone-800"><Mic size={18} className="text-emerald-600" /> {t.voice}</div>
                  <button onClick={() => setScanningFood(true)} className="text-xs bg-stone-50 hover:bg-emerald-50 text-stone-600 px-4 py-2 rounded-xl border border-stone-100 transition-colors flex items-center gap-2 font-bold italic">
                    <Camera size={14}/> {t.scanFood}
                  </button>
                </div>
                <div className="flex gap-2">
                  <textarea value={userInput} onChange={e => setUserInput(e.target.value)} placeholder={t.placeholderVoice} className="flex-1 text-sm bg-stone-50 p-4 rounded-2xl border border-stone-100 outline-none h-24" />
                  <button onClick={startVoiceInput} className={`p-4 rounded-full self-end shadow-lg transition-all ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-emerald-600 text-white'}`}><Mic size={24}/></button>
                </div>
              </div>
              <div className={`bg-white p-6 rounded-[32px] border border-stone-200 shadow-sm space-y-4 transition-all duration-300 ${!useFridge ? 'opacity-30 pointer-events-none grayscale' : 'opacity-100'}`}>
                <div className="flex items-center gap-2 font-bold text-stone-800"><ShoppingBasket size={18} className="text-emerald-600" /> {t.productsAtHome}</div>
                <textarea value={fridgeContents} onChange={e => setFridgeContents(e.target.value)} placeholder={t.placeholderFridge} className="w-full text-sm bg-stone-50 p-4 rounded-2xl border border-stone-100 outline-none h-24" />
              </div>
            </div>

            <div className="text-center">
              <button onClick={() => getDailyPlan()} disabled={loading} className="bg-emerald-600 text-white px-12 py-5 rounded-[40px] font-bold inline-flex items-center gap-3 hover:bg-emerald-700 transition-all shadow-xl disabled:opacity-50">
                <Sparkles size={22} /> {loading ? t.generating : t.createPlan}
              </button>
            </div>

            {recommendation && <RecommendationView 
              recommendation={recommendation} 
              onReset={() => setRecommendation(null)} 
              onRefine={getDailyPlan}
              onMealClick={setSelectedMeal}
              loading={loading}
              lang={language}
            />}
          </div>
        )}
        {currentView === 'calendar' && <CalendarSection cycle={cycle} setCycle={setCycle} />}
        {currentView === 'profile' && <ProfileSection user={user} setUser={setUser} />}
        {currentView === 'labs' && <LabsSection />}
        {currentView === 'shopping' && <ShoppingList recommendation={recommendation} user={user} setUser={setUser} lang={language} />}
        
        {selectedMeal && <MealModal meal={selectedMeal} onClose={() => setSelectedMeal(null)} lang={language} />}
        {scanningFood && <FoodScanModal onClose={() => setScanningFood(false)} user={user!} cycle={cycle} lang={language} />}
      </main>
    </div>
  );
};

export default App;
