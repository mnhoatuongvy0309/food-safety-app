import { useState } from 'react';
import { PackageCheck, RefreshCw, Plus, Trash2, Save, CheckCircle, FileText } from 'lucide-react';
import SC from '../components/shared/SC';
import { DAYS, UNITS } from '../constants';
import { fmtDateVN } from '../lib/helpers';
import { exportStorageInput, downloadPdf } from '../lib/PdfExporter';

export default function Step1({ dayData, update, ingTpl, tplName, dow, date, school }) {
  const [count, setCount] = useState(dayData.childrenCount || 50);
  const ingredients = dayData.step1?.ingredients || [];

  const mutate = (fn) => update(prev => ({
    ...prev,
    step1: { ...prev.step1, status: 'in-progress', ingredients: fn(prev.step1?.ingredients || []) },
  }));

  const loadTpl = () => {
    if (!tplName) { alert('Chưa có mẫu thực đơn. Hãy thiết lập lịch tuần trong Cấu hình.'); return; }
    const dayKey = dow && DAYS.includes(dow) ? dow : 'Thứ 2';
    const src = ingTpl[tplName]?.[dayKey] || [];
    if (!src.length) {
      alert(`Mẫu nguyên liệu "${tplName} – ${dayKey}" chưa có dữ liệu.\nVào Cấu hình → Nguyên liệu mẫu để nhập.`);
      return;
    }
    mutate(() => src.map(i => ({ ...i, id: Date.now() + Math.random() })));
  };

  const adj = (id, d) => mutate(p =>
    p.map(i => i.id !== id ? i : { ...i, quantity: String(Math.max(0, (parseFloat(i.quantity) || 0) + d)) })
  );

  const complete = () => {
    if (!ingredients.length) { alert('Hãy nhập ít nhất một nguyên liệu.'); return; }
    update(prev => ({
      ...prev,
      childrenCount: count,
      step1: { ...prev.step1, status: 'completed', completedAt: new Date().toISOString(), ingredients },
    }));
    alert('✅ Hoàn thành Bước 1 – Nhập kho!');
  };

  const pdf = () => {
    const doc = exportStorageInput(dayData, school, date);
    downloadPdf(doc, 'Phieu-nhap-kho');
  };

  return (
    <div className="space-y-3">
      <div className="bg-orange-500 text-white rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <PackageCheck className="w-6 h-6" />
          <div>
            <h2 className="font-bold text-base">BƯỚC 1: NHẬP KHO</h2>
            <p className="text-xs opacity-80">{fmtDateVN(date)} ({dow || 'CN'}) · {tplName || 'Chưa có mẫu'}</p>
          </div>
        </div>
        {dayData.step1?.status === 'completed' && <CheckCircle className="w-6 h-6" />}
      </div>

      <SC num="1" title="Số lượng suất ăn">
        <div className="flex items-center gap-3">
          <button onClick={() => setCount(c => Math.max(1, c - 1))} className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 font-bold text-lg hover:bg-orange-200">−</button>
          <input
            type="number" value={count}
            onChange={e => setCount(Math.max(1, +e.target.value || 1))}
            className="w-20 text-center border border-orange-200 rounded-xl py-2 font-bold text-orange-900 text-lg outline-none"
          />
          <button onClick={() => setCount(c => c + 1)} className="w-9 h-9 rounded-xl bg-orange-100 text-orange-700 font-bold text-lg hover:bg-orange-200">+</button>
          <span className="text-sm text-gray-500">(suất)</span>
        </div>
      </SC>

      <SC num="2" title="Danh sách nguyên liệu">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-gray-400">(Bấm số để sửa)</span>
          <button onClick={loadTpl} className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg font-semibold hover:bg-blue-100">
            <RefreshCw className="w-3.5 h-3.5" /> Tải từ mẫu
          </button>
        </div>

        {!ingredients.length
          ? <div className="text-center py-8 text-gray-400 text-sm bg-gray-50 rounded-xl mb-3">
              Nhấn <strong>"Tải từ mẫu"</strong> hoặc thêm thủ công bên dưới.
            </div>
          : <div className="space-y-3 mb-3">
              {ingredients.map((item, i) => (
                <div key={item.id} className="border border-orange-100 rounded-xl p-3 bg-orange-50">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-bold text-orange-500 w-6 shrink-0">{i + 1}.</span>
                    <input
                      value={item.name}
                      onChange={e => mutate(p => p.map(x => x.id === item.id ? { ...x, name: e.target.value } : x))}
                      placeholder="Tên nguyên liệu"
                      className="flex-1 px-2.5 py-1.5 text-sm border border-orange-200 rounded-lg bg-white outline-none"
                    />
                    <button onClick={() => mutate(p => p.filter(x => x.id !== item.id))} className="text-red-400 p-1 shrink-0">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5 pl-8 flex-wrap">
                    <span className="text-xs text-gray-400 shrink-0">KL:</span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button onClick={() => adj(item.id, -0.5)} className="w-8 h-8 bg-orange-200 rounded-lg text-orange-800 font-bold hover:bg-orange-300">−</button>
                      <input
                        type="number" value={item.quantity}
                        onChange={e => mutate(p => p.map(x => x.id === item.id ? { ...x, quantity: e.target.value } : x))}
                        className="w-16 text-center text-sm border border-orange-200 rounded-lg py-1.5 outline-none bg-white"
                      />
                      <button onClick={() => adj(item.id, 0.5)} className="w-8 h-8 bg-orange-200 rounded-lg text-orange-800 font-bold hover:bg-orange-300">+</button>
                    </div>
                    <select
                      value={item.unit}
                      onChange={e => mutate(p => p.map(x => x.id === item.id ? { ...x, unit: e.target.value } : x))}
                      className="px-2 py-1.5 text-sm border border-orange-200 rounded-lg bg-white"
                    >
                      {UNITS.map(u => <option key={u}>{u}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center gap-2 pl-8 mt-1.5">
                    <span className="text-xs text-gray-400 shrink-0">NCC:</span>
                    <input
                      value={item.supplier || ''}
                      onChange={e => mutate(p => p.map(x => x.id === item.id ? { ...x, supplier: e.target.value } : x))}
                      placeholder="Nhà cung cấp..."
                      className="flex-1 px-2.5 py-1 text-sm border border-orange-200 rounded-lg bg-white outline-none"
                    />
                  </div>
                </div>
              ))}
            </div>
        }

        <button
          onClick={() => mutate(p => [...p, { id: Date.now(), name: '', quantity: '', unit: 'kg', supplier: '' }])}
          className="w-full py-2.5 border-2 border-dashed border-orange-300 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-50 flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Thêm nguyên liệu khác ngoài mẫu
        </button>
      </SC>

      <div className="flex gap-2">
        <button
          onClick={complete}
          className="flex-1 py-4 bg-orange-600 text-white rounded-2xl font-bold text-base hover:bg-orange-700 flex items-center justify-center gap-3 shadow-lg"
        >
          <Save className="w-5 h-5" /> XÁC NHẬN & LƯU VÀO SỔ NGÀY
        </button>
        <button onClick={pdf} className="px-5 py-4 bg-orange-100 text-orange-700 rounded-2xl hover:bg-orange-200 flex items-center gap-2 font-semibold">
          <FileText className="w-5 h-5" /> PDF
        </button>
      </div>
    </div>
  );
}
