import { useState } from 'react';
import { Archive, Save, CheckCircle, Plus, FileText } from 'lucide-react';
import SC from '../components/shared/SC';
import { DAYS, MEALS, MEAL_EMOJI, UNITS } from '../constants';
import { fmtDateVN, fmtTimeVN } from '../lib/helpers';
import { exportSampleStorageLog, downloadPdf } from '../lib/PdfExporter';

export default function Step4({ dayData, update, menuTpl, tplName, dow, now, school, date }) {
  const [meal, setMeal] = useState('Sáng');
  const dayKey = dow && DAYS.includes(dow) ? dow : 'Thứ 2';

  const tplDishes = tplName ? (menuTpl[tplName]?.[dayKey]?.[meal] || []) : [];
  const mealStore = dayData.step4?.meals?.[meal] || {};
  const samples = mealStore.samples || tplDishes.map((d, i) => ({
    id: i + Date.now(),
    dishName: d,
    quantity: '100',
    unit: 'g',
    savedTime: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    checked: true,
    isFixed: true,
  }));

  const mutateSamples = (fn) => update(prev => ({
    ...prev,
    step4: {
      ...prev.step4,
      meals: {
        ...prev.step4?.meals,
        [meal]: { ...prev.step4?.meals?.[meal], samples: fn(prev.step4?.meals?.[meal]?.samples || samples) },
      },
    },
  }));

  const updSample = (id, f, v) => mutateSamples(p => p.map(s => s.id === id ? { ...s, [f]: v } : s));

  const confirm = () => {
    const savedAt  = new Date().toISOString();
    const expiryAt = new Date(Date.now() + 86_400_000).toISOString();
    update(prev => ({
      ...prev,
      step4: {
        ...prev.step4,
        status: 'completed',
        completedAt: savedAt,
        meals: { ...prev.step4?.meals, [meal]: { samples, savedAt, expiryAt, disposed: false } },
      },
    }));
    alert(`✅ Đã lưu mẫu bữa ${meal}\nHủy trước: ${fmtTimeVN(expiryAt)}`);
  };

  const dispose = (m) => {
    if (!window.confirm(`Xác nhận hủy mẫu bữa ${m}?`)) return;
    update(prev => ({
      ...prev,
      step4: {
        ...prev.step4,
        meals: {
          ...prev.step4?.meals,
          [m]: { ...prev.step4?.meals?.[m], disposed: true, disposedAt: new Date().toISOString() },
        },
      },
    }));
  };

  const getLeft = (exp) => {
    const d = new Date(exp) - now;
    if (d <= 0) return { l: '⛔ Đã hết hạn', exp: true };
    return { l: `⏳ Còn ${Math.floor(d / 3_600_000)}h${Math.floor((d % 3_600_000) / 60_000)}p`, exp: false };
  };

  const pdf = () => {
    const doc = exportSampleStorageLog(dayData, school, date);
    downloadPdf(doc, 'So-luu-mau-24h');
  };

  const saved = Object.entries(dayData.step4?.meals || {}).filter(([, s]) => s.savedAt);

  return (
    <div className="space-y-3">
      <div className="bg-green-600 text-white rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Archive className="w-6 h-6" />
          <div>
            <h2 className="font-bold text-base">BƯỚC 4: LƯU MẪU THỨC ĂN</h2>
            <p className="text-xs opacity-80">{fmtDateVN(date)} ({dow || 'CN'}) · {tplName ? `Đang dùng: ${tplName}` : 'Chưa có mẫu'}</p>
          </div>
        </div>
        {dayData.step4?.status === 'completed' && <CheckCircle className="w-6 h-6" />}
      </div>

      <SC num="1" title="Chọn bữa ăn để lưu mẫu">
        <div className="flex gap-3">
          {MEALS.map(m => {
            const s = dayData.step4?.meals?.[m];
            return (
              <label key={m} className="flex-1 cursor-pointer">
                <input type="radio" name="b4meal" checked={meal === m} onChange={() => setMeal(m)} className="sr-only" />
                <div className={`text-center py-3 rounded-xl border-2 transition font-semibold text-sm ${
                  meal === m ? 'bg-green-100 border-green-500 text-green-800' : 'bg-white border-gray-200 text-gray-600'
                }`}>
                  <div>{MEAL_EMOJI[m]} {m}</div>
                  {s?.savedAt && !s?.disposed && <div className="text-xs text-green-600">🥫 Đang lưu</div>}
                  {s?.disposed && <div className="text-xs text-gray-400">✓ Đã hủy</div>}
                </div>
              </label>
            );
          })}
        </div>
      </SC>

      <SC num="2" title="Danh sách mẫu lưu (Tự động load)">
        {!samples.length && !tplDishes.length
          ? <p className="text-sm text-gray-400 italic text-center py-4">Chưa có thực đơn cho bữa này.</p>
          : <div className="space-y-3">
              {samples.map((s, i) => (
                <div key={s.id} className={`border rounded-xl p-3 transition ${s.checked ? 'border-green-200 bg-green-50' : 'border-gray-200 bg-gray-50'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <input type="checkbox" checked={s.checked} onChange={e => updSample(s.id, 'checked', e.target.checked)} className="accent-green-500 w-4 h-4" />
                    <span className="text-xs text-green-600 font-bold w-5">{i + 1}.</span>
                    {s.isFixed
                      ? <span className="flex-1 text-sm font-semibold text-gray-800">{s.dishName}</span>
                      : <input value={s.dishName} onChange={e => updSample(s.id, 'dishName', e.target.value)} placeholder="Tên món..." className="flex-1 px-2 py-1 text-sm border border-green-200 rounded bg-white outline-none" />
                    }
                  </div>
                  {s.checked && (
                    <div className="flex items-center gap-2 pl-10 flex-wrap">
                      <span className="text-xs text-gray-500">Lượng:</span>
                      <input
                        type="number" value={s.quantity}
                        onChange={e => updSample(s.id, 'quantity', e.target.value)}
                        className="w-16 text-center text-sm border border-green-200 rounded-lg py-1 outline-none bg-white"
                      />
                      <select value={s.unit} onChange={e => updSample(s.id, 'unit', e.target.value)} className="px-2 py-1 text-xs border border-green-200 rounded-lg bg-white">
                        {UNITS.map(u => <option key={u}>{u}</option>)}
                      </select>
                      <span className="text-xs text-gray-500">Giờ lưu:</span>
                      <input type="time" value={s.savedTime} onChange={e => updSample(s.id, 'savedTime', e.target.value)} className="px-2 py-1 text-xs border border-green-200 rounded-lg bg-white outline-none" />
                    </div>
                  )}
                </div>
              ))}
            </div>
        }
        <button
          onClick={() => mutateSamples(p => [...p, {
            id: Date.now(), dishName: '', quantity: '100', unit: 'g',
            savedTime: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
            checked: true, isFixed: false,
          }])}
          className="mt-3 w-full py-2.5 border-2 border-dashed border-green-300 text-green-600 rounded-xl text-sm font-semibold hover:bg-green-50 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm món phát sinh
        </button>
      </SC>

      <div className="flex gap-2">
        <button onClick={confirm} className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-bold hover:bg-green-700 flex items-center justify-center gap-2 shadow-lg">
          <Save className="w-5 h-5" /> XÁC NHẬN ĐÃ LƯU MẪU
        </button>
        <button onClick={pdf} className="px-5 py-4 bg-orange-100 text-orange-700 rounded-2xl hover:bg-orange-200 flex items-center gap-2 font-semibold">
          <FileText className="w-5 h-5" /> PDF
        </button>
      </div>

      {saved.length > 0 && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-100">
          <h3 className="font-bold text-orange-900 mb-3 text-sm">📋 Đang theo dõi mẫu</h3>
          <div className="space-y-2">
            {saved.map(([m, data]) => {
              const { l, exp } = getLeft(data.expiryAt);
              return (
                <div key={m} className={`p-3 rounded-xl border-2 ${data.disposed ? 'border-gray-200 bg-gray-50' : exp ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-sm">{MEAL_EMOJI[m]} Bữa {m}</p>
                      <p className="text-xs text-gray-500">Lưu: {fmtTimeVN(data.savedAt)} · HH: {fmtTimeVN(data.expiryAt)}</p>
                      {!data.disposed && <p className={`text-xs font-bold ${exp ? 'text-red-600' : 'text-green-600'}`}>{l}</p>}
                      {data.disposed && <p className="text-xs text-gray-400">✓ Đã hủy: {fmtTimeVN(data.disposedAt)}</p>}
                    </div>
                    {!data.disposed && (
                      <button onClick={() => dispose(m)} className={`px-3 py-1.5 rounded-lg text-xs font-bold text-white ${exp ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`}>
                        🗑️ Hủy
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
