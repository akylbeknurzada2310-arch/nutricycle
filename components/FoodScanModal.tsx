
import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, CycleData, Language, FoodAnalysis } from '../types';
import { X, Camera, RefreshCw, Upload, CheckCircle2, Flame, UtensilsCrossed, Heart, AlertCircle, Info } from 'lucide-react';
import { analyzeFoodImage } from '../geminiService';
import { calculatePhase } from '../utils/cycleCalculator';

interface Props {
  onClose: () => void;
  user: UserProfile;
  cycle: CycleData;
  lang: Language;
}

const translations = {
  ru: {
    title: "Сканер Nutricycle",
    desc: "Сфотографируй еду для мгновенного анализа",
    analyzing: "Анализируем...",
    reScan: "Снять заново",
    upload: "Загрузить фото",
    scan: "Сканировать",
    portion: "Порция",
    items: "Продукты",
    macros: "БЖУ",
    micros: "Микроэлементы",
    protein: "Белки",
    fat: "Жиры",
    carbs: "Углеводы",
    calories: "ккал",
    phaseCare: "Забота о цикле",
    error: "Не удалось распознать еду. Попробуй еще раз."
  },
  en: {
    title: "Nutricycle Scanner",
    desc: "Take a photo of your meal for instant analysis",
    analyzing: "Analyzing...",
    reScan: "Retake",
    upload: "Upload Photo",
    scan: "Scan",
    portion: "Portion",
    items: "Items",
    macros: "Macros",
    micros: "Micros",
    protein: "Protein",
    fat: "Fat",
    carbs: "Carbs",
    calories: "kcal",
    phaseCare: "Cycle Care",
    error: "Could not recognize food. Please try again."
  },
  ky: {
    title: "Nutricycle Сканери",
    desc: "Тамакты дароо анализдөө үчүн сүрөткө тартыңыз",
    analyzing: "Анализделүүдө...",
    reScan: "Кайра тартуу",
    upload: "Сүрөт жүктөө",
    scan: "Сканерлөө",
    portion: "Порция",
    items: "Азыктар",
    macros: "БЖУ",
    micros: "Микроэлементтер",
    protein: "Белоктор",
    fat: "Майлар",
    carbs: "Углеводдор",
    calories: "ккал",
    phaseCare: "Цикл жөнүндө камкордук",
    error: "Тамакты таануу мүмкүн болгон жок. Кайра аракет кылыңыз."
  }
};

const FoodScanModal: React.FC<Props> = ({ onClose, user, cycle, lang }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImg, setCapturedImg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FoodAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, []);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(s);
      if (videoRef.current) videoRef.current.srcObject = s;
    } catch (e) { console.error("Camera access denied", e); }
  };

  const stopCamera = () => {
    stream?.getTracks().forEach(track => track.stop());
  };

  const capture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      canvas.getContext('2d')?.drawImage(video, 0, 0);
      const data = canvas.toDataURL('image/jpeg');
      setCapturedImg(data);
      stopCamera();
      processImage(data.split(',')[1]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const data = reader.result as string;
        setCapturedImg(data);
        stopCamera();
        processImage(data.split(',')[1]);
      };
      reader.readAsDataURL(file);
    }
  };

  const processImage = async (base64: string) => {
    setLoading(true);
    setError(null);
    try {
      const lastPeriodStart = cycle.periodDays.length > 0 ? [...cycle.periodDays].sort().reverse()[0] : user.lastPeriodDate;
      const phaseData = calculatePhase(lastPeriodStart, cycle.cycleLength);
      const result = await analyzeFoodImage(base64, user, phaseData.name, lang);
      setAnalysis(result);
    } catch (e) {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setCapturedImg(null);
    setAnalysis(null);
    setError(null);
    startCamera();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/80 backdrop-blur-md p-4 animate-in fade-in duration-300">
      <div className="bg-[#fdfbf7] w-full max-w-2xl max-h-[90vh] rounded-[40px] shadow-2xl overflow-hidden flex flex-col relative">
        <button onClick={onClose} className="absolute top-6 right-6 p-2 bg-white/20 hover:bg-white/40 rounded-full text-white z-20"><X size={20}/></button>

        <div className="flex-1 overflow-y-auto">
          {!capturedImg ? (
            <div className="relative aspect-video sm:aspect-square bg-black overflow-hidden group">
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-2 border-dashed border-white/30 m-8 rounded-[40px] pointer-events-none group-hover:border-emerald-400 transition-colors" />
              <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-4 px-6">
                <p className="text-white text-sm font-bold bg-black/50 px-6 py-2 rounded-full backdrop-blur-sm italic">{t.desc}</p>
                <div className="flex gap-4">
                  <button onClick={() => fileInputRef.current?.click()} className="p-5 bg-white/20 text-white rounded-full backdrop-blur-md hover:bg-white/30 transition-all"><Upload size={24}/></button>
                  <button onClick={capture} className="p-6 bg-emerald-600 text-white rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all border-4 border-white/20"><Camera size={32}/></button>
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 space-y-8 animate-in slide-in-from-bottom-6 duration-500">
              <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="w-full md:w-64 aspect-square rounded-[32px] overflow-hidden shadow-lg border-4 border-white shrink-0 relative">
                  <img src={capturedImg} className="w-full h-full object-cover" />
                  {loading && (
                    <div className="absolute inset-0 bg-emerald-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white p-4 text-center">
                      <RefreshCw className="animate-spin mb-3" size={32} />
                      <p className="text-sm font-bold italic">{t.analyzing}</p>
                    </div>
                  )}
                </div>

                {analysis && (
                  <div className="flex-1 space-y-6">
                    <header>
                      <h2 className="text-3xl font-bold italic text-stone-900">{analysis.dishName}</h2>
                      <p className="text-emerald-600 font-bold text-xs uppercase tracking-widest flex items-center gap-1 mt-1">
                        <UtensilsCrossed size={14}/> {t.portion}: {analysis.portionEstimate}
                      </p>
                    </header>

                    <div className="grid grid-cols-3 gap-3">
                      <MacroCard label={t.protein} value={analysis.macros.protein} unit="г" color="bg-orange-50 text-orange-700" />
                      <MacroCard label={t.fat} value={analysis.macros.fat} unit="г" color="bg-yellow-50 text-yellow-700" />
                      <MacroCard label={t.carbs} value={analysis.macros.carbs} unit="г" color="bg-emerald-50 text-emerald-700" />
                    </div>

                    <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm flex items-center justify-between">
                       <div className="flex items-center gap-3">
                         <div className="p-3 bg-red-50 rounded-2xl text-red-500"><Flame size={20}/></div>
                         <p className="text-sm font-bold text-stone-400 uppercase tracking-widest">{t.calories}</p>
                       </div>
                       <p className="text-2xl font-bold text-stone-900">{analysis.calories}</p>
                    </div>
                  </div>
                )}
              </div>

              {analysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                  <div className="space-y-6">
                    <section>
                       <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3 italic">{t.items}</h4>
                       <div className="flex flex-wrap gap-2">
                         {analysis.detectedItems.map((it, i) => (
                           <span key={i} className="px-4 py-2 bg-stone-100 rounded-xl text-xs font-medium italic text-stone-600 border border-stone-200">{it}</span>
                         ))}
                       </div>
                    </section>
                    <section>
                       <h4 className="text-xs font-bold text-stone-400 uppercase tracking-widest mb-3 italic">{t.micros}</h4>
                       <ul className="space-y-2">
                         {analysis.micros.map((m, i) => (
                           <li key={i} className="flex items-center gap-2 text-xs text-stone-500 italic">
                             <CheckCircle2 size={14} className="text-emerald-500 shrink-0" /> {m}
                           </li>
                         ))}
                       </ul>
                    </section>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-8 rounded-[32px] border border-stone-100 shadow-sm space-y-4">
                       <div className="flex items-center gap-2 text-sm font-bold text-emerald-700 italic">
                         <Heart size={16} className="text-red-400"/> {t.phaseCare}
                       </div>
                       <p className="text-sm text-stone-600 leading-relaxed italic">{analysis.comment}</p>
                    </div>
                    <div className="bg-emerald-900 p-8 rounded-[32px] text-white italic text-center text-sm shadow-xl">
                      "{analysis.supportMessage}"
                    </div>
                  </div>
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-100 p-6 rounded-3xl flex items-center gap-4 text-red-700">
                  <AlertCircle size={24}/>
                  <p className="text-sm font-bold italic">{error}</p>
                  <button onClick={reset} className="ml-auto text-xs underline font-bold uppercase tracking-widest">{t.reScan}</button>
                </div>
              )}

              <div className="flex justify-center pt-4">
                <button onClick={reset} className="text-stone-400 hover:text-emerald-600 text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors">
                  <RefreshCw size={14}/> {t.reScan}
                </button>
              </div>
            </div>
          )}
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    </div>
  );
};

const MacroCard = ({ label, value, unit, color }: any) => (
  <div className={`p-4 rounded-2xl border border-white/50 text-center shadow-sm ${color}`}>
    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-1">{label}</p>
    <p className="text-lg font-bold">{value}<span className="text-[10px] ml-0.5">{unit}</span></p>
  </div>
);

export default FoodScanModal;
