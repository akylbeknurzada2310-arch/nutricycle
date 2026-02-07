
import React, { useState, useRef } from 'react';
import { Recommendation, UserProfile, PriceHistory, Language } from '../types';
import { ShoppingCart, CheckCircle2, Circle, Camera, Receipt, Wallet, Loader2 } from 'lucide-react';
import { parseReceipt } from '../geminiService';

interface Props {
  recommendation: Recommendation | null;
  user: UserProfile;
  setUser: (u: UserProfile) => void;
  lang: Language;
}

const translations = {
  ru: {
    title: "Список покупок",
    scan: "Скан чека",
    scanning: "Сканируем...",
    budget: "Примерный бюджет",
    basedOn: "Основано на твоих прошлых чеках",
    empty: "Сначала создай меню на Дашборде.",
    som: "сом"
  },
  en: {
    title: "Shopping List",
    scan: "Scan Receipt",
    scanning: "Scanning...",
    budget: "Estimated Budget",
    basedOn: "Based on your past receipts",
    empty: "Create a plan on Dashboard first.",
    som: "som"
  },
  ky: {
    title: "Сатып алуу тизмеси",
    scan: "Чек сканерлөө",
    scanning: "Сканерлөө...",
    budget: "Болжолдуу бюджет",
    basedOn: "Мурунку чектериңизге негизделген",
    empty: "Адегенде Дашборддон меню түзүңүз.",
    som: "сом"
  }
};

const ShoppingList: React.FC<Props> = ({ recommendation, user, setUser, lang }) => {
  const [checkedItems, setCheckedItems] = useState<string[]>([]);
  const [scanning, setScanning] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = translations[lang];

  const toggleItem = (item: string) => {
    setCheckedItems(prev => prev.includes(item) ? prev.filter(i => i !== item) : [...prev, item]);
  };

  const handleScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanning(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64Img = (reader.result as string).split(',')[1];
        const items = await parseReceipt(base64Img);
        const newHistory: PriceHistory[] = items.map(i => ({
          item: i.item.toLowerCase(),
          price: i.price,
          date: new Date().toISOString()
        }));
        setUser({ ...user, priceHistory: [...(user.priceHistory || []), ...newHistory] });
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
    } finally {
      setScanning(false);
    }
  };

  const calculateBudget = () => {
    if (!recommendation) return 0;
    let total = 0;
    const history = user.priceHistory || [];
    recommendation.shoppingList.forEach(ing => {
      const matched = history.find(h => ing.toLowerCase().includes(h.item) || h.item.includes(ing.toLowerCase()));
      total += matched ? matched.price : 120; // Default Kyrgyz market estimate
    });
    return total;
  };

  if (!recommendation) {
    return (
      <div className="max-w-xl mx-auto text-center py-20 space-y-4">
        <ShoppingCart className="mx-auto text-stone-200" size={60} />
        <p className="text-stone-400 font-medium">{t.empty}</p>
      </div>
    );
  }

  const budget = calculateBudget();

  return (
    <div className="max-w-xl mx-auto space-y-8 animate-in fade-in pb-20">
      <div className="flex justify-between items-center">
        <h2 className="text-3xl font-bold italic">{t.title}</h2>
        <button 
          onClick={() => fileInputRef.current?.click()} 
          disabled={scanning}
          className="bg-stone-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-stone-800 disabled:opacity-50"
        >
          {scanning ? <Loader2 className="animate-spin" size={18} /> : <Camera size={18} />}
          {scanning ? t.scanning : t.scan}
        </button>
        <input type="file" ref={fileInputRef} onChange={handleScan} accept="image/*" className="hidden" />
      </div>

      <div className="bg-emerald-900 text-white p-8 rounded-[40px] shadow-xl flex items-center gap-6">
        <div className="bg-emerald-800 p-4 rounded-3xl"><Wallet size={32} /></div>
        <div>
          <p className="text-emerald-300 text-[10px] font-bold uppercase tracking-widest mb-1">{t.budget}</p>
          <p className="text-3xl font-bold">~ {budget} <span className="text-sm">{t.som}</span></p>
          <p className="text-[10px] text-emerald-400 mt-1">{t.basedOn}</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[32px] border border-stone-200 shadow-sm">
        <div className="space-y-4">
          {recommendation.shoppingList.map((item, idx) => (
            <button key={idx} onClick={() => toggleItem(item)} className="w-full flex items-center gap-4 p-4 rounded-2xl hover:bg-stone-50 transition-colors text-left group">
              {checkedItems.includes(item) ? (
                <CheckCircle2 className="text-emerald-500 shrink-0" size={24} />
              ) : (
                <Circle className="text-stone-200 shrink-0 group-hover:text-emerald-200" size={24} />
              )}
              <span className={`font-medium italic ${checkedItems.includes(item) ? 'line-through text-stone-300' : 'text-stone-700'}`}>{item}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShoppingList;
