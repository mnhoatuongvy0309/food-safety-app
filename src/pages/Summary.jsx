import { useState } from 'react';
import {
  ChevronDown, ChevronRight, CheckCircle, Circle, Clock,
  Calendar, ArrowLeft, PackageCheck, ChefHat, ShieldCheck, Archive,
} from 'lucide-react';
import { MEALS, MEAL_EMOJI } from '../constants';
import { fmtDateVN, fmtTimeVN, getDayOfWeek } from '../lib/helpers';

// ─── helpers ─────────────────────────────────────────────────────────────────

const STEPS = ['step1', 'step2', 'step3', 'step4'];
const STEP_LABEL = { step1: 'NK', step2: 'CB', step3: 'TA', step4: 'LM' };
const STEP_COLOR = {
  completed:    'bg-green-500 text-white',
  'in-progress':'bg-blue-400 text-white',
  pending:      'bg-gray-100 text-gray-400',
};

function getWeekDates(startDate, endDate) {
  const dates = [];
  const end = new Date(endDate + 'T00:00:00');
  const cur = new Date(startDate + 'T00:00:00');
  while (cur <= end) {
    const dow = cur.getDay();
    if (dow >= 1 && dow <= 6) dates.push(cur.toISOString().split('T')[0]);
    cur.setDate(cur.getDate() + 1);
  }
  return dates;
}

function StepBadge({ stepKey, status }) {
  return (
    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${STEP_COLOR[status] || STEP_COLOR.pending}`}>
      {STEP_LABEL[stepKey]}
    </span>
  );
}

function StatusIcon({ status }) {
  if (status === 'completed')   return <CheckCircle className="w-4 h-4 text-green-500" />;
  if (status === 'in-progress') return <Clock className="w-4 h-4 text-blue-400" />;
  return <Circle className="w-4 h-4 text-gray-200" />;
}

// ─── Day Detail (read-only review of all 4 steps) ────────────────────────────

function DayDetail({ date, dayData, week, onBack }) {
  const dow = getDayOfWeek(date);

  const Section = ({ color, icon: Icon, title, status, children }) => (
    <div className={`rounded-xl border overflow-hidden ${color.border}`}>
      <div className={`px-4 py-3 flex items-center justify-between ${color.bg}`}>
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${color.icon}`} />
          <span className={`font-bold text-sm ${color.text}`}>{title}</span>
        </div>
        <StatusIcon status={status} />
      </div>
      <div className="bg-white p-4">{children}</div>
    </div>
  );

  const Empty = ({ msg }) => (
    <p className="text-sm text-gray-400 italic text-center py-2">{msg}</p>
  );

  // Step 1 data
  const s1 = dayData?.step1;
  const ings = s1?.ingredients || [];

  // Step 2 data
  const s2meals = dayData?.step2?.meals || {};

  // Step 3 data
  const s3meals = dayData?.step3?.meals || {};

  // Step 4 data
  const s4meals = dayData?.step4?.meals || {};

  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="bg-white rounded-xl px-4 py-3 shadow-sm border border-orange-100 flex items-center gap-3">
        <button onClick={onBack} className="p-1.5 rounded-lg hover:bg-orange-100 text-orange-600 transition">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div>
          <p className="font-bold text-orange-900 text-base">{dow} · {fmtDateVN(date)}</p>
          <p className="text-xs text-gray-400">Tuần {week?.weekNum} · {week?.template || '—'}</p>
        </div>
        <div className="ml-auto flex items-center gap-1">
          {STEPS.map(s => <StepBadge key={s} stepKey={s} status={dayData?.[s]?.status || 'pending'} />)}
        </div>
      </div>

      {/* BƯỚC 1 */}
      <Section
        color={{ bg: 'bg-orange-50', border: 'border-orange-200', icon: 'text-orange-600', text: 'text-orange-900' }}
        icon={PackageCheck} title="BƯỚC 1: NHẬP KHO" status={s1?.status}
      >
        {!ings.length
          ? <Empty msg="Chưa có dữ liệu nhập kho." />
          : <>
              <div className="flex items-center gap-4 mb-3 text-xs text-gray-500">
                <span>Số suất: <strong className="text-orange-700">{dayData?.childrenCount || '—'}</strong></span>
                {s1?.completedAt && <span>Xác nhận: <strong>{fmtTimeVN(s1.completedAt)}</strong></span>}
              </div>
              <div className="overflow-x-auto -mx-4 px-4">
                <table className="w-full min-w-[340px] text-xs">
                  <thead>
                    <tr className="bg-orange-100 text-orange-800">
                      <th className="py-1.5 px-2 text-left w-6">#</th>
                      <th className="py-1.5 px-2 text-left">Nguyên liệu</th>
                      <th className="py-1.5 px-2 text-center">KL</th>
                      <th className="py-1.5 px-2 text-center">ĐV</th>
                      <th className="py-1.5 px-2 text-left">NCC</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ings.map((item, i) => (
                      <tr key={item.id} className={i % 2 === 0 ? 'bg-white' : 'bg-orange-50'}>
                        <td className="py-1.5 px-2 text-gray-400">{i + 1}</td>
                        <td className="py-1.5 px-2 font-medium text-gray-800">{item.name || '—'}</td>
                        <td className="py-1.5 px-2 text-center text-gray-700">{item.quantity || '—'}</td>
                        <td className="py-1.5 px-2 text-center text-gray-500">{item.unit}</td>
                        <td className="py-1.5 px-2 text-gray-500">{item.supplier || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
        }
      </Section>

      {/* BƯỚC 2 */}
      <Section
        color={{ bg: 'bg-blue-50', border: 'border-blue-200', icon: 'text-blue-600', text: 'text-blue-900' }}
        icon={ChefHat} title="BƯỚC 2: KIỂM TRA CHẾ BIẾN" status={dayData?.step2?.status}
      >
        {!Object.keys(s2meals).length
          ? <Empty msg="Chưa có dữ liệu chế biến." />
          : <div className="space-y-3">
              {MEALS.filter(m => s2meals[m]).map(m => {
                const r = s2meals[m];
                return (
                  <div key={m} className="border border-blue-100 rounded-lg p-3 bg-blue-50">
                    <p className="font-bold text-blue-800 text-sm mb-2">{MEAL_EMOJI[m]} Bữa {m}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                      <span>Món: <strong>{r.dishName || '—'}</strong></span>
                      <span>Số suất: <strong>{r.servings}</strong></span>
                      <span>Sơ chế: <strong>{r.timePrep || '—'}</strong></span>
                      <span>CB xong: <strong>{r.timeDone || '—'}</strong></span>
                      <span>Người CB: <strong>{r.cook || '—'}</strong></span>
                      <span>Thiết bị: <strong>{r.equipment || '—'}</strong></span>
                      <span>Khu bếp: <strong>{r.kitchen || '—'}</strong></span>
                      <span className={r.sensory === 'Đạt' ? 'text-green-700' : 'text-red-600'}>
                        Cảm quan: <strong>{r.sensory || '—'}</strong>
                      </span>
                      {r.note && <span className="col-span-2 text-orange-700">Ghi chú: {r.note}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
        }
      </Section>

      {/* BƯỚC 3 */}
      <Section
        color={{ bg: 'bg-purple-50', border: 'border-purple-200', icon: 'text-purple-600', text: 'text-purple-900' }}
        icon={ShieldCheck} title="BƯỚC 3: KIỂM TRA TRƯỚC KHI ĂN" status={dayData?.step3?.status}
      >
        {!Object.keys(s3meals).length
          ? <Empty msg="Chưa có dữ liệu kiểm tra trước ăn." />
          : <div className="space-y-3">
              {MEALS.filter(m => s3meals[m]).map(m => {
                const r = s3meals[m];
                return (
                  <div key={m} className="border border-purple-100 rounded-lg p-3 bg-purple-50">
                    <p className="font-bold text-purple-800 text-sm mb-2">{MEAL_EMOJI[m]} Bữa {m}</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600">
                      <span>Nấu xong: <strong>{r.timeDone || '—'}</strong></span>
                      <span>Bắt đầu ăn: <strong>{r.timeServe || '—'}</strong></span>
                      <span className={r.sensory === 'Đạt' ? 'text-green-700' : 'text-red-600'}>
                        Cảm quan: <strong>{r.sensory}</strong>
                      </span>
                      <span className={r.utensils === 'Sạch' ? 'text-green-700' : 'text-red-600'}>
                        Dụng cụ: <strong>{r.utensils}</strong>
                      </span>
                      <span className={`col-span-2 font-bold text-sm ${r.allow ? 'text-green-700' : 'text-red-600'}`}>
                        Kết luận: {r.allow ? '● CHO PHÉP ĂN' : '○ KHÔNG CHO PHÉP'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
        }
      </Section>

      {/* BƯỚC 4 */}
      <Section
        color={{ bg: 'bg-green-50', border: 'border-green-200', icon: 'text-green-700', text: 'text-green-900' }}
        icon={Archive} title="BƯỚC 4: LƯU MẪU THỨC ĂN" status={dayData?.step4?.status}
      >
        {!Object.keys(s4meals).length
          ? <Empty msg="Chưa có dữ liệu lưu mẫu." />
          : <div className="space-y-2">
              {MEALS.filter(m => s4meals[m]?.savedAt).map(m => {
                const r = s4meals[m];
                const exp = new Date(r.expiryAt);
                return (
                  <div key={m} className={`border rounded-lg p-3 text-xs ${r.disposed ? 'border-gray-200 bg-gray-50' : 'border-green-200 bg-green-50'}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-sm text-green-800">{MEAL_EMOJI[m]} Bữa {m}</span>
                      {r.disposed
                        ? <span className="text-gray-400 font-semibold">✓ Đã hủy</span>
                        : <span className="text-green-600 font-semibold">🥫 Đã lưu</span>
                      }
                    </div>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-gray-600">
                      <span>Lưu lúc: <strong>{fmtTimeVN(r.savedAt)}</strong></span>
                      <span>Hết hạn: <strong>{fmtTimeVN(r.expiryAt)}</strong></span>
                      {r.disposed && r.disposedAt && (
                        <span className="col-span-2 text-gray-400">Hủy lúc: {fmtTimeVN(r.disposedAt)}</span>
                      )}
                    </div>
                    {r.samples?.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {r.samples.filter(s => s.checked).map((s, i) => (
                          <span key={i} className="px-2 py-0.5 bg-white border border-green-200 rounded text-xs text-gray-700">
                            {s.dishName} {s.quantity}{s.unit}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
        }
      </Section>
    </div>
  );
}

// ─── Summary main ─────────────────────────────────────────────────────────────

export default function Summary({ schedule, allData }) {
  const [openWeek, setOpenWeek] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null); // { date, week }

  if (selectedDay) {
    return (
      <DayDetail
        date={selectedDay.date}
        dayData={allData[selectedDay.date]}
        week={selectedDay.week}
        onBack={() => setSelectedDay(null)}
      />
    );
  }

  if (schedule.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center shadow-sm border border-orange-100">
        <Calendar className="w-12 h-12 text-orange-200 mx-auto mb-3" />
        <p className="font-semibold text-gray-500">Chưa có tuần học nào.</p>
        <p className="text-xs text-gray-400 mt-1">Vào Cấu hình → Lịch 37 tuần để thêm.</p>
      </div>
    );
  }

  const totalDone = schedule.reduce((acc, week) => {
    return acc + getWeekDates(week.startDate, week.endDate)
      .filter(d => STEPS.every(s => allData[d]?.[s]?.status === 'completed')).length;
  }, 0);
  const totalDays = schedule.reduce((acc, w) => acc + getWeekDates(w.startDate, w.endDate).length, 0);

  return (
    <div className="space-y-3">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { v: schedule.length, l: 'Tuần đã lập', color: 'text-orange-500' },
          { v: totalDays,       l: 'Ngày học',    color: 'text-orange-500' },
          { v: totalDone,       l: 'Ngày xong',   color: 'text-green-500'  },
        ].map(({ v, l, color }) => (
          <div key={l} className="bg-white rounded-xl p-3 text-center border border-orange-100 shadow-sm">
            <p className={`text-2xl font-bold ${color}`}>{v}</p>
            <p className="text-xs text-gray-500 mt-0.5">{l}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-400 px-1">Bấm vào ngày để xem lại dữ liệu</p>

      {/* Week list */}
      {schedule.map(week => {
        const dates = getWeekDates(week.startDate, week.endDate);
        const isOpen = openWeek === week.weekNum;
        const doneSteps = dates.reduce((acc, d) => {
          if (!allData[d]) return acc;
          return acc + STEPS.filter(s => allData[d][s]?.status === 'completed').length;
        }, 0);
        const totalSteps = dates.length * 4;
        const pct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;
        const allDone = pct === 100;

        return (
          <div key={week.weekNum} className="bg-white rounded-xl shadow-sm border border-orange-100 overflow-hidden">
            <button
              onClick={() => setOpenWeek(isOpen ? null : week.weekNum)}
              className="w-full px-4 py-3 flex items-center justify-between hover:bg-orange-50 transition"
            >
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 ${allDone ? 'bg-green-500 text-white' : 'bg-orange-500 text-white'}`}>
                  {week.weekNum}
                </div>
                <div className="text-left">
                  <p className="font-semibold text-sm text-gray-900">
                    Tuần {week.weekNum}
                    <span className="ml-2 text-xs font-normal text-orange-500 bg-orange-50 px-1.5 py-0.5 rounded">{week.template}</span>
                  </p>
                  <p className="text-xs text-gray-400">{fmtDateVN(week.startDate)} → {fmtDateVN(week.endDate)}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className={`text-sm font-bold ${allDone ? 'text-green-500' : 'text-orange-500'}`}>{pct}%</p>
                  <p className="text-xs text-gray-400">{doneSteps}/{totalSteps}</p>
                </div>
                {isOpen
                  ? <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                  : <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                }
              </div>
            </button>

            <div className="h-1 bg-orange-100">
              <div className={`h-1 transition-all ${allDone ? 'bg-green-400' : 'bg-orange-400'}`} style={{ width: `${pct}%` }} />
            </div>

            {isOpen && (
              <div className="divide-y divide-gray-50">
                {dates.map(d => {
                  const data = allData[d];
                  const dow = getDayOfWeek(d);
                  const done = STEPS.filter(s => data?.[s]?.status === 'completed').length;
                  const inProg = STEPS.some(s => data?.[s]?.status === 'in-progress');

                  return (
                    <button
                      key={d}
                      onClick={() => setSelectedDay({ date: d, week })}
                      className="w-full px-4 py-2.5 flex items-center justify-between hover:bg-orange-50 active:bg-orange-100 transition text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-xs font-bold text-orange-600 w-11 shrink-0">{dow}</span>
                        <span className="text-xs text-gray-500 shrink-0">{fmtDateVN(d)}</span>
                        {!data && <span className="text-xs text-gray-300">Chưa có dữ liệu</span>}
                        {data && done === 4 && (
                          <span className="flex items-center gap-1 text-xs text-green-600 font-semibold">
                            <CheckCircle className="w-3 h-3" /> Hoàn thành
                          </span>
                        )}
                        {data && done < 4 && inProg && (
                          <span className="flex items-center gap-1 text-xs text-blue-500 font-semibold">
                            <Clock className="w-3 h-3" /> {done}/4
                          </span>
                        )}
                        {data && done > 0 && done < 4 && !inProg && (
                          <span className="text-xs text-orange-500 font-semibold">{done}/4 bước</span>
                        )}
                        {data && done === 0 && !inProg && (
                          <span className="text-xs text-gray-400">0/4</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {STEPS.map(s => (
                          <StepBadge key={s} stepKey={s} status={data?.[s]?.status || 'pending'} />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
