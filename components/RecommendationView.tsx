
import React, { useState } from 'react';
import { Recommendation, Meal, Language } from '../types';
import { Coffee, Sun, Moon, Info, RefreshCw, BarChart3, CheckCircle2, Utensils, Send, MessageSquareText, ChevronRight } from 'lucide-react';

interface Props {
  recommendation: Recommendation;
  onReset: () => void;
  onRefine: (feedback: string) => void;
  onMealClick: (meal: Meal) => void;
  loading: boolean;
  lang: Language;
}

const translations = {
  ru: {
    phase: "ФАЗА",
    protein: "Белки",
    fat: "Жиры",
    carbs: "Углеводы",
    kcal: "ккал в день",
    day: "День",
    menu: "Меню дня",
    refine: "Корректировка",
    placeholderRefine: "Что заменить?",
    micros: "Микронутриенты",
    care: "Забота нутрициолога",
    reset: "Начать заново"
  },
  en: {
    phase: "PHASE",
    protein: "Proteins",
    fat: "Fats",
    carbs: "Carbs",
    kcal: "kcal per day",
    day: "Day",
    menu: "Day Menu",
    refine: "Adjustments",
    placeholderRefine: "What to change?",
    micros: "Micronutrients",
    care: "Nutritionist Care",
    reset: "Start over"
  },
  ky: {
    phase: "ФАЗАСЫ",
    protein: "Белоктор",
    fat: "Майлар",
    carbs: "Углеводдор",
    kcal: "ккал күнүнө",
    day: "Күн",
    menu: "Күндүн менюсу",
    refine: "Түзөтүү",
    placeholderRefine: "Эмнени алмаштыруу керек?",
    micros: "Микронутриенттер",
    care: "Нутрициологдун камкордугу",
    reset: "Башынан баштоо"
  }
};

const RecommendationView: React.FC<Props> = ({ recommendation, onReset, onRefine, onMealClick, loading, lang }) => {
  const [activeDayIdx, setActiveDayIdx] = useState(0);
  const [feedback, setFeedback] = useState("");
  const t = translations[lang];
  
  const currentDay = recommendation.days[activeDayIdx] || recommendation.days[0];

  const handleSendFeedback = () => {
    if (feedback.trim()) {
      onRefine(feedback);
      setFeedback("");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-700 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-emerald-900 text-white p-8 rounded-[40px] shadow-2xl relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-emerald-300 font-semibold mb-2 tracking-widest uppercase text-[10px]">{recommendation.phaseName} {t.phase}</p>
            <h2 className="text-3xl font-bold mb-4 leading-tight">{recommendation.phaseDescription}</h2>
            <div className="grid grid-cols-3 gap-4 border-t border-emerald-800 pt-6 mt-4">
              <div className="text-center">
                <p className="text-emerald-400 text-[10px] mb-1 font-bold uppercase tracking-widest">{t.protein}</p>
                <p className="text-xl font-bold">{recommendation.macros?.protein || 0}г</p>
              </div>
              <div className="text-center">
                <p className="text-emerald-400 text-[10px] mb-1 font-bold uppercase tracking-widest">{t.fat}</p>
                <p className="text-xl font-bold">{recommendation.macros?.fat || 0}г</p>
              </div>
              <div className="text-center">
                <p className="text-emerald-400 text-[10px] mb-1 font-bold uppercase tracking-widest">{t.carbs}</p>
                <p className="text-xl font-bold">{recommendation.macros?.carbs || 0}г</p>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-amber-50 p-8 rounded-[40px] border border-amber-100 flex items-center justify-center text-center">
          <div>
            <p className="text-amber-900 font-bold text-3xl mb-1">{recommendation.calories}</p>
            <p className="text-amber-800 text-[10px] font-bold uppercase tracking-widest">{t.kcal}</p>
          </div>
        </div>
      </div>

      {recommendation.days.length > 1 && (
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-[32px] border border-stone-200 shadow-sm">
          {recommendation.days.map((d, idx) => (
            <button key={idx} onClick={() => setActiveDayIdx(idx)} className={`flex-1 min-w-[100px] py-3 rounded-2xl text-xs font-bold transition-all ${activeDayIdx === idx ? 'bg-emerald-600 text-white shadow-lg' : 'text-stone-400 hover:bg-stone-50'}`}>
              {t.day} {d.dayNumber}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-2xl font-bold flex items-center gap-3 mb-2 italic"><BarChart3 className="text-emerald-600" /> {t.menu}</h3>
          {currentDay.meals.map((meal, idx) => (
            <MealItem key={idx} meal={meal} onClick={() => onMealClick(meal)} />
          ))}
        </div>
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-[32px] border border-stone-200 shadow-sm space-y-4">
            <h4 className="text-sm font-bold flex items-center gap-2 italic"><MessageSquareText size={16} className="text-emerald-600" /> {t.refine}</h4>
            <div className="relative">
              <textarea value={feedback} onChange={e => setFeedback(e.target.value)} placeholder={t.placeholderRefine} className="w-full text-xs bg-stone-50 p-4 rounded-2xl border border-stone-100 outline-none focus:border-emerald-500 h-24 resize-none" />
              <button onClick={handleSendFeedback} disabled={loading || !feedback.trim()} className="absolute bottom-3 right-3 p-2 bg-emerald-600 text-white rounded-full shadow-lg disabled:bg-stone-300">
                {loading ? <RefreshCw className="animate-spin" size={16} /> : <Send size={16} />}
              </button>
            </div>
          </div>
          <div className="bg-white p-8 rounded-[32px] border border-stone-200 shadow-sm">
            <h4 className="text-sm font-bold mb-6 italic">{t.micros}</h4>
            <ul className="space-y-4">
              {recommendation.micros.map((m, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-stone-600 italic"><CheckCircle2 size={16} className="text-emerald-500 mt-0.5" /> <span>{m}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

const MealItem = ({ meal, onClick }: { meal: Meal, onClick: () => void }) => {
  const getIcon = (label: string) => {
    const l = label.toLowerCase();
    if (l.includes('breakfast') || l.includes('завтрак') || l.includes('эртең мененки')) return <Coffee className="text-orange-500" />;
    if (l.includes('lunch') || l.includes('обед') || l.includes('түшкү')) return <Sun className="text-yellow-500" />;
    if (l.includes('dinner') || l.includes('ужин') || l.includes('кечки')) return <Moon className="text-blue-500" />;
    return <Utensils className="text-emerald-500" />;
  };

  return (
    <button onClick={onClick} className="w-full bg-white p-8 rounded-[32px] border border-stone-100 flex flex-col sm:flex-row gap-6 hover:shadow-lg transition-all border-l-4 border-l-emerald-500 group text-left relative overflow-hidden">
      <div className="bg-stone-50 p-4 rounded-2xl h-fit w-fit group-hover:bg-emerald-50 transition-colors">
        {getIcon(meal.label)}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-stone-400 text-[10px] uppercase tracking-widest mb-1 italic">{meal.label}</h4>
        <p className="text-stone-900 font-bold text-xl mb-3">{meal.name}</p>
        <div className="flex flex-wrap gap-2">
          {meal.ingredients?.map((ing, i) => (
            <span key={i} className="text-[11px] bg-stone-100 text-stone-600 px-3 py-1.5 rounded-xl font-medium italic group-hover:bg-white transition-colors">{ing}</span>
          ))}
        </div>
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-200 group-hover:text-emerald-400 transition-colors">
        <ChevronRight size={24} />
      </div>
    </button>
  );
};

export default RecommendationView;
