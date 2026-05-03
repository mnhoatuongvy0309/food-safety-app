import { useState, useEffect, useCallback } from 'react';
import { Calendar, ChefHat, PackageCheck, Archive, Bell, Settings, ShieldCheck, BarChart2 } from 'lucide-react';

import { KEYS, lsLoad, lsSave } from '../lib/storage';
import { todayStr, getDayOfWeek, getWeekForDate, fmtDateVN } from '../lib/helpers';
import { makeEmptyMenuTpl, makeEmptyIngTpl, makeDayData } from '../lib/templates';

import Dashboard from '../pages/Dashboard';
import Config    from '../pages/Config';
import Step1     from '../pages/Step1';
import Step2     from '../pages/Step2';
import Step3     from '../pages/Step3';
import Step4     from '../pages/Step4';
import Summary   from '../pages/Summary';

const NAV = [
  { id: 'dashboard', label: 'Hôm nay',  icon: Calendar     },
  { id: 'summary',   label: 'Tổng hợp', icon: BarChart2    },
  { id: 'config',    label: 'Cấu hình', icon: Settings     },
  { id: 'step1',     label: 'Bước 1',   icon: PackageCheck },
  { id: 'step2',     label: 'Bước 2',   icon: ChefHat      },
  { id: 'step3',     label: 'Bước 3',   icon: ShieldCheck  },
  { id: 'step4',     label: 'Bước 4',   icon: Archive      },
];

// Sections that show the date picker
const DATE_SECTIONS = new Set(['dashboard', 'step1', 'step2', 'step3', 'step4']);

export default function FoodSafetyApp() {
  const [section, setSection]   = useState('dashboard');
  const [date, setDate]         = useState(todayStr);
  const [school, setSchool]     = useState(() => lsLoad(KEYS.school, 'Trường Mầm Non'));
  const [menuTpl, setMenuTpl]   = useState(() => lsLoad(KEYS.menuTpl, { 'Mẫu 1': makeEmptyMenuTpl(), 'Mẫu 2': makeEmptyMenuTpl() }));
  const [ingTpl, setIngTpl]     = useState(() => lsLoad(KEYS.ingTpl,  { 'Mẫu 1': makeEmptyIngTpl(),  'Mẫu 2': makeEmptyIngTpl()  }));
  const [schedule, setSchedule] = useState(() => lsLoad(KEYS.schedule, []));
  const [allData, setAllData]   = useState(() => lsLoad(KEYS.dayData, {}));
  const [now, setNow]           = useState(() => new Date());

  useEffect(() => lsSave(KEYS.menuTpl,  menuTpl),  [menuTpl]);
  useEffect(() => lsSave(KEYS.ingTpl,   ingTpl),   [ingTpl]);
  useEffect(() => lsSave(KEYS.schedule, schedule), [schedule]);
  useEffect(() => lsSave(KEYS.dayData,  allData),  [allData]);
  useEffect(() => lsSave(KEYS.school,   school),   [school]);
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const week    = getWeekForDate(date, schedule);
  const tplName = week?.template || null;
  const weekNum = week?.weekNum  || null;
  const dow     = getDayOfWeek(date);
  const dayData = allData[date] || makeDayData();

  const expiryAlerts = Object.entries(allData).flatMap(([d, data]) =>
    Object.entries(data.step4?.meals || {})
      .filter(([, s]) => s.savedAt && !s.disposed && new Date(s.expiryAt) < now)
      .map(([meal]) => ({ date: d, meal }))
  );

  const update = useCallback((updater) => {
    setAllData(prev => {
      const cur  = prev[date] || makeDayData();
      const next = typeof updater === 'function' ? updater(cur) : { ...cur, ...updater };
      return { ...prev, [date]: next };
    });
  }, [date]);

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Top header ── */}
      <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-orange-200">
        <div className="max-w-2xl mx-auto px-3 py-2.5 flex items-center gap-2">
          {/* Logo */}
          <div className="w-9 h-9 shrink-0 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow">
            <ChefHat className="w-5 h-5 text-white" />
          </div>

          {/* School + date info */}
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-orange-900 leading-tight truncate">Quản lý Cấp dưỡng</h1>
            <p className="text-xs text-orange-500 truncate">{school}</p>
          </div>

          {/* Right: date + alerts */}
          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-gray-800 leading-tight">{dow || 'CN'} · {fmtDateVN(date)}</p>
            <p className="text-xs text-gray-400 leading-tight">
              {weekNum ? `Tuần ${weekNum}` : 'Chưa xếp lịch'} · {tplName || '—'}
            </p>
          </div>

          {/* Alert bell */}
          {expiryAlerts.length > 0 && (
            <button
              onClick={() => setSection('step4')}
              className="shrink-0 flex items-center gap-1 bg-red-50 border border-red-200 text-red-600 rounded-lg px-2 py-1"
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="text-xs font-bold">{expiryAlerts.length}</span>
            </button>
          )}
        </div>

        {/* Date picker bar — only for day-specific sections */}
        {DATE_SECTIONS.has(section) && (
          <div className="max-w-2xl mx-auto px-3 pb-2 flex items-center gap-2">
            <span className="text-xs text-gray-400 shrink-0">Ngày:</span>
            <input
              type="date" value={date}
              onChange={e => setDate(e.target.value)}
              className="flex-1 min-w-0 px-2 py-1.5 border border-orange-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-400 outline-none bg-white"
            />
            <button
              onClick={() => setDate(todayStr())}
              className="shrink-0 text-xs px-3 py-1.5 bg-orange-100 text-orange-700 rounded-lg hover:bg-orange-200 font-semibold"
            >
              Hôm nay
            </button>
            {dow === null && (
              <span className="shrink-0 text-xs text-amber-600 font-semibold">⚠️ CN</span>
            )}
          </div>
        )}
      </header>

      {/* ── Main content ── */}
      {/* pb-20: clear the fixed bottom nav; extra pb-safe for notched phones */}
      <main className="max-w-2xl mx-auto px-3 pt-4 pb-24">
        {section === 'dashboard' && (
          <Dashboard dayData={dayData} expiryAlerts={expiryAlerts} weekNum={weekNum} tplName={tplName} setSection={setSection} />
        )}
        {section === 'summary' && (
          <Summary schedule={schedule} allData={allData} />
        )}
        {section === 'config' && (
          <Config menuTpl={menuTpl} setMenuTpl={setMenuTpl} ingTpl={ingTpl} setIngTpl={setIngTpl} schedule={schedule} setSchedule={setSchedule} school={school} setSchool={setSchool} />
        )}
        {section === 'step1' && (
          <Step1 dayData={dayData} update={update} ingTpl={ingTpl} tplName={tplName} dow={dow} date={date} school={school} />
        )}
        {section === 'step2' && (
          <Step2 dayData={dayData} update={update} menuTpl={menuTpl} tplName={tplName} dow={dow} date={date} school={school} />
        )}
        {section === 'step3' && (
          <Step3 dayData={dayData} update={update} menuTpl={menuTpl} tplName={tplName} dow={dow} school={school} date={date} />
        )}
        {section === 'step4' && (
          <Step4 dayData={dayData} update={update} menuTpl={menuTpl} tplName={tplName} dow={dow} now={now} school={school} date={date} />
        )}
      </main>

      {/* ── Bottom navigation ── */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-orange-100"
        style={{
          boxShadow: '0 -2px 12px rgba(0,0,0,0.08)',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        <div
          className="max-w-2xl mx-auto flex overflow-x-auto"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {NAV.map(item => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                style={{ minWidth: 52 }}
                className={`flex-1 flex flex-col items-center justify-center py-2 px-1 transition-colors ${
                  active ? 'text-orange-600' : 'text-gray-400 active:text-orange-500'
                }`}
              >
                <div className={`flex items-center justify-center w-8 h-7 rounded-lg mb-0.5 transition-colors ${active ? 'bg-orange-100' : ''}`}>
                  <item.icon className={`w-[18px] h-[18px] ${active ? 'text-orange-600' : 'text-gray-400'}`} />
                </div>
                <span className={`text-[10px] leading-none font-semibold ${active ? 'text-orange-600' : 'text-gray-400'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

    </div>
  );
}
