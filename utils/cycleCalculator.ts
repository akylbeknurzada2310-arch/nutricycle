
export const calculatePhase = (lastDate: string, length: number) => {
  if (!lastDate) return { day: 1, phase: 'follicular', name: 'Фолликулярная' };
  
  const start = new Date(lastDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) % length || 1;

  if (diffDays <= 5) return { day: diffDays, phase: 'menstrual', name: 'Менструальная' };
  if (diffDays <= 12) return { day: diffDays, phase: 'follicular', name: 'Фолликулярная' };
  if (diffDays <= 15) return { day: diffDays, phase: 'ovulatory', name: 'Овуляторная' };
  return { day: diffDays, phase: 'luteal', name: 'Лютеиновая' };
};
