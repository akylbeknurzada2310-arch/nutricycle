
import React from 'react';
import { ClipboardCheck, FileUp, AlertCircle, Bell } from 'lucide-react';

const LabsSection: React.FC = () => {
  const checkups = [
    { name: "Ферритин и Железо", period: "Раз в 6 месяцев", status: "Пора сдать", urgent: true },
    { name: "Витамин D (25-OH)", period: "Раз в год", status: "В норме", urgent: false },
    { name: "ТТГ и гормоны щитовидной железы", period: "Раз в 6 месяцев", status: "Скоро", urgent: false },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold">Анализы и Чекап</h2>
          <p className="text-stone-500">Твой график контроля здоровья</p>
        </div>
        <button className="bg-stone-900 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-stone-800 transition-all">
          <FileUp size={18} /> Загрузить PDF/Фото
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-8 rounded-[32px] border border-stone-200">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Bell className="text-emerald-600" size={20} /> Предстоящие обследования
          </h3>
          <div className="space-y-4">
            {checkups.map((c, i) => (
              <div key={i} className={`p-4 rounded-2xl border transition-all ${c.urgent ? 'bg-red-50 border-red-100' : 'bg-stone-50 border-stone-100'}`}>
                <div className="flex justify-between items-start mb-1">
                  <span className={`text-sm font-bold ${c.urgent ? 'text-red-700' : 'text-stone-700'}`}>{c.name}</span>
                  {c.urgent && <AlertCircle size={16} className="text-red-500" />}
                </div>
                <div className="flex justify-between text-xs text-stone-500">
                  <span>{c.period}</span>
                  <span className={c.urgent ? 'text-red-500 font-bold' : ''}>{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-emerald-50 p-8 rounded-[32px] border border-emerald-100 flex flex-col justify-center text-center">
          <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <ClipboardCheck className="text-emerald-600" size={28} />
          </div>
          <h3 className="text-xl font-bold text-emerald-900 mb-2">Все под контролем</h3>
          <p className="text-emerald-700 text-sm">Мы напомним тебе за 2 недели до даты следующего чекапа. Здоровье — это дисциплина любви к себе.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[32px] border border-stone-200">
        <h3 className="text-lg font-bold mb-4">История загрузок</h3>
        <div className="text-center py-12 text-stone-400 border-2 border-dashed border-stone-100 rounded-2xl">
          <p>Пока нет загруженных результатов. Твои данные будут храниться здесь в зашифрованном виде.</p>
        </div>
      </div>
    </div>
  );
};

export default LabsSection;
