
import React, { useState, useEffect } from 'react';
import { UserData, LifeStage, Goal, Climate } from '../types';
import { ChevronRight, ChevronLeft, MapPin, Calendar, Activity, Zap, Moon, HeartPulse } from 'lucide-react';

interface Props {
  onSubmit: (data: UserData) => void;
}

const UserForm: React.FC<Props> = ({ onSubmit }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<UserData>({
    name: '',
    age: 28,
    height: 165,
    weight: 60,
    goal: 'maintenance',
    lifeStage: 'cycle',
    activityLevel: 'Умеренная',
    country: 'Кыргызстан',
    city: 'Бишкек',
    sleepHours: 8,
    cycleLength: 28,
    periodLength: 5,
    lastPeriodDate: new Date().toISOString().split('T')[0],
    symptoms: []
  });

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const resp = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await resp.json();
          if (data.address) {
            setFormData(prev => ({
              ...prev,
              country: data.address.country || prev.country,
              city: data.address.city || data.address.town || data.address.village || prev.city
            }));
          }
        } catch (e) { console.error("Geo error", e); }
      });
    }
  }, []);

  const updateField = (field: keyof UserData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-2xl font-bold flex items-center gap-2 text-emerald-900">Давай познакомимся</h3>
            <div className="space-y-4">
              <input type="text" placeholder="Твое имя" value={formData.name} onChange={e => updateField('name', e.target.value)} className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500" />
              <div className="grid grid-cols-3 gap-4">
                <div><label className="text-xs text-stone-500">Возраст</label><input type="number" value={formData.age} onChange={e => updateField('age', Number(e.target.value))} className="w-full bg-white border rounded-xl px-3 py-2" /></div>
                <div><label className="text-xs text-stone-500">Рост (см)</label><input type="number" value={formData.height} onChange={e => updateField('height', Number(e.target.value))} className="w-full bg-white border rounded-xl px-3 py-2" /></div>
                <div><label className="text-xs text-stone-500">Вес (кг)</label><input type="number" value={formData.weight} onChange={e => updateField('weight', Number(e.target.value))} className="w-full bg-white border rounded-xl px-3 py-2" /></div>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-emerald-900">Твоя главная цель</h3>
            <div className="grid grid-cols-1 gap-3">
              {[
                { id: 'maintenance', label: 'Поддержание здоровья', icon: <Activity size={18}/> },
                { id: 'deficit', label: 'Мягкий дефицит (снижение веса)', icon: <Activity size={18}/> },
                { id: 'illness_recovery', label: 'Восстановление после болезни', icon: <HeartPulse size={18}/> },
                { id: 'growth', label: 'Набор массы / Мышцы', icon: <Zap size={18}/> }
              ].map(g => (
                <button key={g.id} onClick={() => updateField('goal', g.id)} className={`flex items-center gap-4 p-4 rounded-2xl border text-left transition-all ${formData.goal === g.id ? 'bg-emerald-600 text-white' : 'bg-white hover:border-emerald-300'}`}>
                  {g.icon} <span>{g.label}</span>
                </button>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-emerald-900">Женское здоровье</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Когда начались последние месячные?</label>
                <input type="date" value={formData.lastPeriodDate} onChange={e => updateField('lastPeriodDate', e.target.value)} className="w-full p-3 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-xs text-stone-500">Средний цикл (дней)</label><input type="number" value={formData.cycleLength} onChange={e => updateField('cycleLength', Number(e.target.value))} className="w-full border rounded-xl p-3" /></div>
                <div><label className="text-xs text-stone-500">Длительность (дней)</label><input type="number" value={formData.periodLength} onChange={e => updateField('periodLength', Number(e.target.value))} className="w-full border rounded-xl p-3" /></div>
              </div>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-emerald-900">Образ жизни</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Активность</label>
                <select value={formData.activityLevel} onChange={e => updateField('activityLevel', e.target.value)} className="w-full p-3 border rounded-xl">
                  <option>Сидячая</option>
                  <option>Умеренная (ходьба)</option>
                  <option>Активная (спорт 3+ раза)</option>
                </select>
              </div>
              <div className="flex items-center gap-4 p-4 bg-stone-50 rounded-2xl">
                <Moon className="text-emerald-600" />
                <div className="flex-1">
                  <label className="text-sm block">Сколько часов ты обычно спишь?</label>
                  <input type="range" min="4" max="12" value={formData.sleepHours} onChange={e => updateField('sleepHours', Number(e.target.value))} className="w-full accent-emerald-600" />
                </div>
                <span className="font-bold">{formData.sleepHours}ч</span>
              </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="space-y-6">
            <h3 className="text-2xl font-bold text-emerald-900">Локация</h3>
            <div className="space-y-4">
              <div><label className="text-xs">Страна</label><input type="text" value={formData.country} onChange={e => updateField('country', e.target.value)} className="w-full p-3 border rounded-xl" /></div>
              <div><label className="text-xs">Город</label><input type="text" value={formData.city} onChange={e => updateField('city', e.target.value)} className="w-full p-3 border rounded-xl" /></div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="bg-white p-10 rounded-[40px] shadow-2xl border border-stone-100">
      <div className="flex justify-between mb-8 gap-1">
        {[1,2,3,4,5].map(i => <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i <= step ? 'bg-emerald-600' : 'bg-stone-100'}`} />)}
      </div>
      {renderStep()}
      <div className="mt-10 flex justify-between">
        {step > 1 && <button onClick={() => setStep(s => s - 1)} className="flex items-center gap-2 text-stone-500 font-bold"><ChevronLeft size={20}/> Назад</button>}
        <div className="flex-1"></div>
        {step < 5 ? (
          <button onClick={() => setStep(s => s + 1)} className="bg-stone-900 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 shadow-lg">Далее <ChevronRight size={20}/></button>
        ) : (
          <button onClick={() => onSubmit(formData)} className="bg-emerald-600 text-white px-12 py-4 rounded-2xl font-bold shadow-lg">Начать путь 🌿</button>
        )}
      </div>
    </div>
  );
};

const Sparkles = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/>
  </svg>
);

export default UserForm;
