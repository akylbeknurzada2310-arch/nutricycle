
import React, { useState, useMemo } from 'react';
import { UserProfile, Goal, Language } from '../types';
import { User, Scale, Ruler, MapPin, Ban, HeartOff, Plus, X, Moon, Activity, Heart } from 'lucide-react';

interface Props {
  user: UserProfile;
  setUser: (u: UserProfile) => void;
}

const ProfileSection: React.FC<Props> = ({ user, setUser }) => {
  const [newAllergy, setNewAllergy] = useState('');
  const [newDislike, setNewDislike] = useState('');
  const [newFavorite, setNewFavorite] = useState('');
  const language: Language = user.language || 'ru';

  const goalLabels = useMemo(() => {
    return {
      ru: {
        maintenance: 'Поддержание',
        deficit: 'Дефицит',
        recovery: 'Восстановление',
        growth: 'Набор массы',
        illness_recovery: 'После болезни'
      },
      en: {
        maintenance: 'Maintenance',
        deficit: 'Deficit',
        recovery: 'Recovery',
        growth: 'Muscle Growth',
        illness_recovery: 'Illness Recovery'
      },
      ky: {
        maintenance: 'Кармоо',
        deficit: 'Дефицит',
        recovery: 'Калыбына келтирүү',
        growth: 'Салмак кошуу',
        illness_recovery: 'Оорудан кийин'
      }
    }[language];
  }, [language]);

  const addAllergy = () => { if (newAllergy) { setUser({...user, allergies: [...user.allergies, newAllergy]}); setNewAllergy(''); } };
  const addDislike = () => { if (newDislike) { setUser({...user, dislikedFoods: [...user.dislikedFoods, newDislike]}); setNewDislike(''); } };
  const addFavorite = () => { if (newFavorite) { setUser({...user, favoriteFoods: [...(user.favoriteFoods || []), newFavorite]}); setNewFavorite(''); } };

  const goals: {id: Goal, label: string}[] = [
    { id: 'maintenance', label: goalLabels.maintenance },
    { id: 'deficit', label: goalLabels.deficit },
    { id: 'illness_recovery', label: goalLabels.illness_recovery },
    { id: 'growth', label: goalLabels.growth }
  ];

  const labels = {
    ru: { weight: "Вес (кг)", height: "Рост (см)", age: "Возраст", goal: "Твоя цель", sleep: "Сон (часов)", country: "Страна", city: "Город", allergies: "Аллергии", disliked: "Не люблю / Не ем", favorites: "Любимые продукты", save: "Сохранить изменения" },
    en: { weight: "Weight (kg)", height: "Height (cm)", age: "Age", goal: "Your Goal", sleep: "Sleep (hours)", country: "Country", city: "City", allergies: "Allergies", disliked: "Disliked Foods", favorites: "Favorite Foods", save: "Save Changes" },
    ky: { weight: "Салмак (кг)", height: "Бою (см)", age: "Жашы", goal: "Сенин максатың", sleep: "Уйку (саат)", country: "Өлкө", city: "Шаар", allergies: "Аллергиялар", disliked: "Жактырбаган азыктар", favorites: "Жакшы көргөн азыктар", save: "Өзгөртүүлөрдү сактоо" }
  }[language];

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in pb-20">
      <h2 className="text-3xl font-bold italic">{language === 'ru' ? 'Мой профиль' : language === 'en' ? 'My Profile' : 'Менин профилим'}</h2>
      
      <div className="bg-white p-8 rounded-[40px] border border-stone-200 shadow-sm space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <ProfileInput label={labels.weight} icon={<Scale size={16}/>} value={user.weight} onChange={v => setUser({...user, weight: Number(v)})} />
          <ProfileInput label={labels.height} icon={<Ruler size={16}/>} value={user.height} onChange={v => setUser({...user, height: Number(v)})} />
          <ProfileInput label={labels.age} icon={<User size={16}/>} value={user.age} onChange={v => setUser({...user, age: Number(v)})} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase flex items-center gap-1"><Activity size={14}/> {labels.goal}</label>
            <select 
              value={user.goal} 
              onChange={e => setUser({...user, goal: e.target.value as Goal})}
              className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-100 outline-none focus:border-emerald-500 font-medium"
            >
              {goals.map(g => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase flex items-center gap-1"><Moon size={14}/> {labels.sleep}</label>
            <input type="number" value={user.sleepHours} onChange={e => setUser({...user, sleepHours: Number(e.target.value)})} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-100" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-stone-50">
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase flex items-center gap-1"><MapPin size={14}/> {labels.country}</label>
            <input value={user.country} onChange={e => setUser({...user, country: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-100" />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold text-stone-400 uppercase flex items-center gap-1"><MapPin size={14}/> {labels.city}</label>
            <input value={user.city} onChange={e => setUser({...user, city: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-stone-50 border border-stone-100" />
          </div>
        </div>

        <div className="space-y-6 pt-4 border-t border-stone-50">
          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-stone-700 text-sm italic">
              <Heart size={18} className="text-emerald-500" /> {labels.favorites}
            </h3>
            <div className="flex flex-wrap gap-2">
              {(user.favoriteFoods || []).map(f => (
                <span key={f} className="bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm border border-emerald-100">
                  {f} <X size={14} className="cursor-pointer" onClick={() => setUser({...user, favoriteFoods: (user.favoriteFoods || []).filter(x => x !== f)})} />
                </span>
              ))}
              <div className="flex gap-2 items-center bg-stone-50 px-3 py-1.5 rounded-xl border border-dashed border-stone-300">
                <input value={newFavorite} onChange={e => setNewFavorite(e.target.value)} placeholder="..." className="bg-transparent outline-none text-xs w-20" onKeyPress={e => e.key === 'Enter' && addFavorite()} />
                <Plus size={14} className="cursor-pointer text-emerald-600" onClick={addFavorite} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-stone-700 text-sm italic">
              <Ban size={18} className="text-red-500" /> {labels.allergies}
            </h3>
            <div className="flex flex-wrap gap-2">
              {user.allergies.map(a => (
                <span key={a} className="bg-red-50 text-red-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm border border-red-100">
                  {a} <X size={14} className="cursor-pointer" onClick={() => setUser({...user, allergies: user.allergies.filter(x => x !== a)})} />
                </span>
              ))}
              <div className="flex gap-2 items-center bg-stone-50 px-3 py-1.5 rounded-xl border border-dashed border-stone-300">
                <input value={newAllergy} onChange={e => setNewAllergy(e.target.value)} placeholder="..." className="bg-transparent outline-none text-xs w-20" onKeyPress={e => e.key === 'Enter' && addAllergy()} />
                <Plus size={14} className="cursor-pointer text-emerald-600" onClick={addAllergy} />
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-bold flex items-center gap-2 text-stone-700 text-sm italic">
              <HeartOff size={18} className="text-orange-500" /> {labels.disliked}
            </h3>
            <div className="flex flex-wrap gap-2">
              {user.dislikedFoods.map(d => (
                <span key={d} className="bg-orange-50 text-orange-700 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 shadow-sm border border-orange-100">
                  {d} <X size={14} className="cursor-pointer" onClick={() => setUser({...user, dislikedFoods: user.dislikedFoods.filter(x => x !== d)})} />
                </span>
              ))}
              <div className="flex gap-2 items-center bg-stone-50 px-3 py-1.5 rounded-xl border border-dashed border-stone-300">
                <input value={newDislike} onChange={e => setNewDislike(e.target.value)} placeholder="..." className="bg-transparent outline-none text-xs w-20" onKeyPress={e => e.key === 'Enter' && addDislike()} />
                <Plus size={14} className="cursor-pointer text-emerald-600" onClick={addDislike} />
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            localStorage.setItem('nutricycle_user', JSON.stringify(user));
            alert(language === 'ru' ? "Профиль обновлен! ✨" : "Profile updated! ✨");
          }} 
          className="w-full bg-emerald-600 text-white py-5 rounded-[28px] font-bold shadow-xl shadow-emerald-50 hover:bg-emerald-700 transition-all active:scale-95"
        >
          {labels.save}
        </button>
      </div>
    </div>
  );
};

const ProfileInput = ({ label, icon, value, onChange }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-bold text-stone-400 uppercase flex items-center gap-1">{icon} {label}</label>
    <input 
      type="number" 
      value={value} 
      onChange={e => onChange(e.target.value)} 
      className="w-full px-4 py-3 rounded-2xl bg-stone-50 border border-stone-100 outline-none focus:bg-white focus:border-emerald-500 transition-all font-bold" 
    />
  </div>
);

export default ProfileSection;
