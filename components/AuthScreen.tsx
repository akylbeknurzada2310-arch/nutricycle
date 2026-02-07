
import React, { useState } from 'react';
import { UserProfile } from '../types';
import { Leaf, ArrowRight, Mail, Lock, ShieldCheck } from 'lucide-react';

interface Props {
  onLogin: (u: UserProfile) => void;
}

const AuthScreen: React.FC<Props> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    // Fix: Added missing favoriteFoods property required by the UserProfile interface
    const mockUser: UserProfile = {
      id: Math.random().toString(36).substr(2, 9),
      name: name || email.split('@')[0],
      email: email,
      age: 28,
      height: 168,
      weight: 62,
      goal: 'maintenance',
      lifeStage: 'cycle',
      country: 'Кыргызстан',
      city: 'Бишкек',
      activityLevel: 'Умеренная',
      sportFrequency: "2-3 раза в неделю",
      sleepHours: 8,
      cycleLength: 28,
      periodLength: 5,
      lastPeriodDate: new Date().toISOString().split('T')[0],
      allergies: [],
      dislikedFoods: [],
      favoriteFoods: []
    };
    onLogin(mockUser);
  };

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white p-10 rounded-[40px] shadow-2xl">
        <div className="flex justify-center mb-6">
          <div className="bg-emerald-600 w-16 h-16 rounded-2xl flex items-center justify-center text-white">
            <Leaf size={32} />
          </div>
        </div>
        
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold mb-2">{isLogin ? 'С возвращением' : 'Создать аккаунт'}</h2>
          <p className="text-stone-500 text-sm">Твои данные под надежной защитой</p>
        </div>
        
        <form onSubmit={handleAuth} className="space-y-4">
          {!isLogin && (
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input 
                type="text" 
                placeholder="Твое имя" 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full pl-12 pr-4 py-4 rounded-2xl bg-stone-50 border border-stone-200 focus:border-emerald-500 outline-none"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input 
              type="email" 
              placeholder="Email" 
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-stone-50 border border-stone-200 focus:border-emerald-500 outline-none"
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input 
              type="password" 
              placeholder="Пароль" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-4 rounded-2xl bg-stone-50 border border-stone-200 focus:border-emerald-500 outline-none"
            />
          </div>
          
          <button className="w-full bg-stone-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-stone-800 transition-all">
            {isLogin ? 'Войти' : 'Зарегистрироваться'} <ArrowRight size={20} />
          </button>
        </form>
        
        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-sm text-emerald-600 font-medium hover:underline"
          >
            {isLogin ? 'Нет аккаунта? Зарегистрируйся' : 'Уже есть аккаунт? Войди'}
          </button>
        </div>

        <div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-stone-400 uppercase tracking-widest">
          <ShieldCheck size={12} />
          <span>Конфиденциальность гарантирована</span>
        </div>
      </div>
    </div>
  );
};

export default AuthScreen;
