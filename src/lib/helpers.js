export const todayStr = () => new Date().toISOString().split('T')[0];

export const getDayOfWeek = (dateStr) => {
  if (!dateStr) return 'Thứ 2';
  const d = new Date(dateStr + 'T00:00:00');
  const map = { 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };
  return map[d.getDay()] || null;
};

export const getWeekForDate = (dateStr, schedule) => {
  for (const w of schedule) {
    if (dateStr >= w.startDate && dateStr <= w.endDate) return w;
  }
  return null;
};

export const fmtDateVN = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
};

export const fmtTimeVN = (iso) => {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('vi-VN', {
    hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit',
  });
};
