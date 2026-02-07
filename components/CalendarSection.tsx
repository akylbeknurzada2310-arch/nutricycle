
import React, { useState } from 'react';
import { CycleData } from '../types';
import { Droplets, Calendar as CalendarIcon, Info, ChevronLeft, ChevronRight, Zap, Leaf, Sparkles, Coffee } from 'lucide-react';

interface Props {
  cycle: CycleData;
  setCycle: (c: CycleData) => void;
}

const CalendarSection: React.FC<Props> = ({ cycle, setCycle }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = (date: Date) => {
    const day = new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    return day === 0 ? 6 : day - 1; // Adjust for Monday start
  };

  const getDayType = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    if (cycle.periodDays.includes(dateStr)) return 'period';

    // Prediction logic
    if (cycle.periodDays.length > 0) {
      const lastPeriodStart = new Date([...cycle.periodDays].sort().reverse()[0]);
      const diffDays = Math.floor((date.getTime() - lastPeriodStart.getTime()) / (1000 * 60 * 60 * 24));
      
      const cycleDay = (diffDays % cycle.cycleLength + cycle.cycleLength) % cycle.cycleLength + 1;
      
      if (cycleDay <= cycle.periodLength) return 'predicted-period';
      if (cycleDay <= 12) return 'follicular';
      if (cycleDay <= 16) return 'ovulatory';
      return 'luteal';
    }
    return 'none';
  };

  const toggleDay = (dayStr: string) => {
    const current = cycle.periodDays || [];
    if (current.includes(dayStr)) {
      setCycle({ ...cycle, periodDays: current.filter(d => d !== dayStr) });
    } else {
      setCycle({ ...cycle, periodDays: [...current, dayStr] });
    }
  };

  const renderCalendar = () => {
    const days = [];
    const totalDays = daysInMonth(currentMonth);
    const startOffset = firstDayOfMonth(currentMonth);

    for (let i = 0; i < startOffset; i++) {
      days.push(<div key={`off-${i}`} className="h-14"></div>);
    }

    for (let d = 1; d <= totalDays; d++) {
      const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), d);
      const dateStr = date.toISOString().split('T')[0];
      const type = getDayType(date);

      const colors: any = {
        'period': 'bg-red-500 text-white shadow-lg z-10 scale-110',
        'predicted-period': 'bg-red-100 text-red-400 border border-red-200 border-dashed',
        'follicular': 'bg-yellow-50 text-yellow-700',
        'ovulatory': 'bg-purple-50 text-purple-700',
        'luteal': 'bg-orange-50 text-orange-700',
        'none': 'bg-white text-stone-400'
      };

      days.push(
        <button
          key={d}
          onClick={() => toggleDay(dateStr)}
          className={`h-14 w-full rounded-2xl flex flex-col items-center justify-center text-xs font-bold transition-all relative ${colors[type] || ''}`}
        >
          {d}
          {type === 'ovulatory' && <Sparkles size={8} className="absolute top-1 right-1 opacity-50" />}
        </button>
      );
    }
    return days;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold italic">Женский календарь</h2>
        <div className="flex gap-2">
          <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() - 1)))} className="p-2 bg-white border rounded-full hover:bg-stone-50"><ChevronLeft size={20}/></button>
          <button onClick={() => setCurrentMonth(new Date(currentMonth.setMonth(currentMonth.getMonth() + 1)))} className="p-2 bg-white border rounded-full hover:bg-stone-50"><ChevronRight size={20}/></button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[40px] border border-stone-200 shadow-sm">
        <div className="text-center font-bold mb-6 uppercase tracking-widest text-emerald-800">
          {currentMonth.toLocaleString('ru', { month: 'long', year: 'numeric' })}
        </div>
        <div className="grid grid-cols-7 gap-2 text-center mb-4">
          {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(d => <div key={d} className="text-[10px] font-bold text-stone-400">{d}</div>)}
        </div>
        <div className="grid grid-cols-7 gap-2">
          {renderCalendar()}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <LegendItem color="bg-red-500" label="Месячные" icon={<Droplets size={12}/>}/>
        <LegendItem color="bg-yellow-50" label="Фолликул." icon={<Leaf size={12}/>}/>
        <LegendItem color="bg-purple-50" label="Овуляция" icon={<Sparkles size={12}/>}/>
        <LegendItem color="bg-orange-50" label="Лютеин." icon={<Coffee size={12}/>}/>
      </div>

      <div className="bg-emerald-900 text-white p-8 rounded-[40px] space-y-4">
        <h3 className="font-bold flex items-center gap-2"><Info size={20} className="text-emerald-400"/> Зачем отмечать?</h3>
        <p className="text-sm text-emerald-100 leading-relaxed">
          Каждая фаза — это особый гормональный коктейль. Фолликулярная фаза — время эстрогена и энергии, а лютеиновая — время прогестерона и замедления. Мы подстраиваем калории и продукты под каждый период, чтобы вы чувствовали себя гармонично.
        </p>
      </div>
    </div>
  );
};

const LegendItem = ({ color, label, icon }: any) => (
  <div className="flex items-center gap-2 p-2 rounded-xl bg-white border border-stone-100 shadow-sm">
    <div className={`w-6 h-6 rounded-lg ${color} flex items-center justify-center shrink-0`}>{icon}</div>
    <span className="text-[10px] font-bold text-stone-600 leading-none">{label}</span>
  </div>
);

export default CalendarSection;
