
import React from 'react';
import { View, Language } from '../types';
import { LayoutDashboard, Calendar, TestTube2, User, LogOut, Leaf, ShoppingCart, Languages } from 'lucide-react';

interface Props {
  currentView: View;
  setView: (v: View) => void;
  onLogout: () => void;
  language: Language;
  setLanguage: (l: Language) => void;
}

const Sidebar: React.FC<Props> = ({ currentView, setView, onLogout, language, setLanguage }) => {
  const menuItems = [
    { id: 'dashboard', icon: <LayoutDashboard size={22} />, label: { ru: 'Дашборд', en: 'Dashboard', ky: 'Дашборд' } },
    { id: 'calendar', icon: <Calendar size={22} />, label: { ru: 'Цикл', en: 'Cycle', ky: 'Цикл' } },
    { id: 'labs', icon: <TestTube2 size={22} />, label: { ru: 'Анализы', en: 'Labs', ky: 'Анализдер' } },
    { id: 'shopping', icon: <ShoppingCart size={22} />, label: { ru: 'Покупки', en: 'Shopping', ky: 'Сатып алуу' } },
    { id: 'profile', icon: <User size={22} />, label: { ru: 'Профиль', en: 'Profile', ky: 'Профиль' } },
  ];

  return (
    <aside className="w-20 md:w-64 bg-white border-r border-stone-200 flex flex-col h-screen sticky top-0">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-emerald-600 p-2 rounded-xl text-white shrink-0">
          <Leaf size={24} />
        </div>
        <h1 className="text-xl font-bold hidden md:block">Nutricycle</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id as View)}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all ${
              currentView === item.id 
              ? 'bg-emerald-50 text-emerald-700 font-bold' 
              : 'text-stone-500 hover:bg-stone-50'
            }`}
          >
            {item.icon}
            <span className="hidden md:block">{item.label[language]}</span>
          </button>
        ))}
      </nav>

      <div className="px-4 py-4 space-y-2 border-t border-stone-100">
        <div className="flex items-center gap-2 px-4 py-2 text-stone-400 text-[10px] font-bold uppercase tracking-widest">
          <Languages size={14} /> <span>{language === 'ru' ? 'Язык' : language === 'en' ? 'Language' : 'Тил'}</span>
        </div>
        <div className="flex flex-col gap-1">
          {[
            { id: 'ru', label: 'Русский' },
            { id: 'en', label: 'English' },
            { id: 'ky', label: 'Кыргызча' }
          ].map(l => (
            <button 
              key={l.id}
              onClick={() => setLanguage(l.id as Language)}
              className={`text-left px-4 py-2 rounded-xl text-xs font-bold transition-all ${language === l.id ? 'bg-stone-900 text-white' : 'text-stone-400 hover:bg-stone-50'}`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 border-t border-stone-100">
        <button 
          onClick={onLogout}
          className="w-full flex items-center gap-4 p-4 text-stone-400 hover:text-red-500 transition-colors"
        >
          <LogOut size={22} />
          <span className="hidden md:block font-medium text-sm">{language === 'ru' ? 'Выход' : language === 'en' ? 'Logout' : 'Чыгуу'}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
