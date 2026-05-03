export const KEYS = {
  menuTpl:  'fs_menuTpl',
  ingTpl:   'fs_ingTpl',
  schedule: 'fs_schedule',
  dayData:  'fs_dayData',
  school:   'fs_school',
};

export const lsLoad = (k, fb) => {
  try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch { return fb; }
};

export const lsSave = (k, v) => {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch {}
};
