
import React, { useState, useEffect } from 'react';
import { Meal, RecipeDetails, Language } from '../types';
import { X, Play, Volume2, Timer, BookOpen, ChefHat, Loader2, Info, Key, ExternalLink } from 'lucide-react';
import { getRecipeDetails, generateVideoTutorial, generateAudioTutorial } from '../geminiService';

interface Props {
  meal: Meal;
  onClose: () => void;
  lang: Language;
}

const translations = {
  ru: {
    steps: "Рецепт",
    video: "Видео-рецепт",
    creating: "Создаем туториал...",
    whyThis: "Почему это блюдо?",
    keyNeeded: "Требуется API ключ",
    keyDesc: "Для генерации видео высокого качества необходимо выбрать ваш платный API ключ Gemini.",
    selectKey: "Выбрать ключ",
    waitVideo: "Рисуем кадры для вас... Это займет около минуты",
    learnBilling: "О платежах"
  },
  en: {
    steps: "Recipe",
    video: "Video Recipe",
    creating: "Creating tutorial...",
    whyThis: "Why this meal?",
    keyNeeded: "API Key Required",
    keyDesc: "To generate high-quality video, you must select your paid Gemini API key.",
    selectKey: "Select Key",
    waitVideo: "Generating frames... This takes about a minute",
    learnBilling: "About billing"
  },
  ky: {
    steps: "Рецепт",
    video: "Видео-рецепт",
    creating: "Видео түзүлүүдө...",
    whyThis: "Эмне үчүн бул тамак?",
    keyNeeded: "API ачкычы керек",
    keyDesc: "Жогорку сапаттагы видео түзүү үчүн Gemini акы төлөнүүчү API ачкычыңызды тандаңыз.",
    selectKey: "Ачкычты тандоо",
    waitVideo: "Видео даярдалып жатат... Бул болжол менен бир мүнөт алат",
    learnBilling: "Төлөмдөр жөнүндө"
  }
};

const MealModal: React.FC<Props> = ({ meal, onClose, lang }) => {
  const [details, setDetails] = useState<RecipeDetails | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loadingRecipe, setLoadingRecipe] = useState(true);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [playingAudio, setPlayingAudio] = useState(false);
  const [audioSource, setAudioSource] = useState<AudioBufferSourceNode | null>(null);
  const [needsKey, setNeedsKey] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const d = await getRecipeDetails(meal.name, lang);
        setDetails(d);
      } catch (e) { console.error(e); }
      finally { setLoadingRecipe(false); }
    };
    fetchDetails();
    return () => { audioSource?.stop(); };
  }, [meal.name, lang]);

  const handleVideo = async () => {
    const hasKey = await (window as any).aistudio.hasSelectedApiKey();
    if (!hasKey) {
      setNeedsKey(true);
      return;
    }

    setGeneratingVideo(true);
    setNeedsKey(false);
    try {
      const url = await generateVideoTutorial(meal.name, "Beautiful aesthetic cooking process.");
      setVideoUrl(url);
    } catch (e) { 
      // Handle the access denied case by showing the key selection again
      if (JSON.stringify(e).includes("Requested entity was not found") || JSON.stringify(e).includes("Permission denied")) {
        setNeedsKey(true);
      } else {
        alert("Error creating video."); 
      }
    }
    finally { setGeneratingVideo(false); }
  };

  const openKeySelector = async () => {
    await (window as any).aistudio.openSelectKey();
    // After selection, we assume success and proceed
    setNeedsKey(false);
    handleVideo();
  };

  const handleAudio = async () => {
    if (playingAudio) {
      audioSource?.stop();
      setPlayingAudio(false);
      return;
    }
    if (!details) return;
    setPlayingAudio(true);
    const source = await generateAudioTutorial(details.steps.join(". "), lang);
    if (source) {
      setAudioSource(source);
      source.onended = () => setPlayingAudio(false);
    } else {
      setPlayingAudio(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-[40px] sm:rounded-[40px] shadow-2xl relative">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-stone-100 rounded-full hover:bg-stone-200 transition-colors z-10"><X size={20}/></button>
        
        <div className="p-8 sm:p-12 space-y-8">
          <header className="space-y-2">
            <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">{meal.label}</h4>
            <h2 className="text-3xl font-bold italic text-stone-900">{meal.name}</h2>
            <div className="flex gap-4">
              {details && (
                <>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-stone-400 uppercase tracking-widest"><Timer size={14}/> {details.prepTime}</span>
                  <span className="flex items-center gap-1 text-[11px] font-bold text-stone-400 uppercase tracking-widest"><ChefHat size={14}/> {details.difficulty}</span>
                </>
              )}
            </div>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div className="bg-stone-50 rounded-[32px] overflow-hidden aspect-[9/16] relative flex items-center justify-center group border border-stone-100 shadow-inner">
                {videoUrl ? (
                  <video src={videoUrl} controls autoPlay loop className="w-full h-full object-cover" />
                ) : needsKey ? (
                  <div className="p-8 text-center space-y-4">
                    <Key className="mx-auto text-amber-500" size={40} />
                    <h3 className="text-sm font-bold">{t.keyNeeded}</h3>
                    <p className="text-[10px] text-stone-500 leading-relaxed italic">{t.keyDesc}</p>
                    <button onClick={openKeySelector} className="bg-amber-600 text-white px-6 py-3 rounded-2xl font-bold text-xs flex items-center gap-2 mx-auto">
                      {t.selectKey}
                    </button>
                    <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-[10px] text-stone-400 flex items-center justify-center gap-1 hover:underline">
                      {t.learnBilling} <ExternalLink size={10} />
                    </a>
                  </div>
                ) : (
                  <div className="text-center p-8 space-y-4">
                    <ChefHat className="mx-auto text-stone-200" size={48} />
                    <button 
                      onClick={handleVideo} 
                      disabled={generatingVideo}
                      className="bg-emerald-600 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 shadow-lg hover:bg-emerald-700 disabled:bg-stone-300"
                    >
                      {generatingVideo ? <Loader2 className="animate-spin" size={18}/> : <Play size={18}/>}
                      {generatingVideo ? t.creating : t.video}
                    </button>
                  </div>
                )}
                {generatingVideo && <div className="absolute inset-0 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 space-y-2">
                    <Loader2 className="animate-spin text-emerald-600 mb-2" size={32} />
                    <p className="text-xs font-bold text-emerald-900 italic">{t.waitVideo}</p>
                </div>}
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold italic flex items-center gap-2"><BookOpen size={20} className="text-emerald-600" /> {t.steps}</h3>
                <button onClick={handleAudio} className={`p-3 rounded-full transition-all ${playingAudio ? 'bg-red-500 text-white animate-pulse' : 'bg-stone-100 text-stone-600'}`}>
                  <Volume2 size={20}/>
                </button>
              </div>

              {loadingRecipe ? (
                <div className="py-10 text-center space-y-3">
                  <Loader2 className="animate-spin mx-auto text-stone-200" size={32}/>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="space-y-4">
                    {details?.steps.map((step, i) => (
                      <div key={i} className="flex gap-4 group">
                        <span className="text-[10px] font-bold text-emerald-600 mt-1 opacity-50">{i+1}</span>
                        <p className="text-sm text-stone-600 leading-relaxed italic border-l-2 border-stone-50 pl-4 group-hover:border-emerald-100 transition-all">{step}</p>
                      </div>
                    ))}
                  </div>
                  <div className="bg-emerald-50 p-6 rounded-3xl space-y-2">
                    <p className="text-[10px] font-bold text-emerald-700 uppercase tracking-widest flex items-center gap-1"><Info size={14}/> {t.whyThis}</p>
                    <p className="text-xs text-emerald-800 leading-relaxed italic">{details?.nutrients}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MealModal;
