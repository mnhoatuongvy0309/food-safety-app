import { useState } from 'react';
import { ChefHat, Save, CheckCircle, FileText } from 'lucide-react';
import SC from '../components/shared/SC';
import { DAYS, MEALS, MEAL_EMOJI, MEAL_TIMES, COOK_OPTIONS, EQUIPMENT_OPTIONS, KITCHEN_OPTIONS } from '../constants';
import { fmtDateVN } from '../lib/helpers';
import { exportProcessingRecord, downloadPdf } from '../lib/PdfExporter';

export default function Step2({ dayData, update, menuTpl, tplName, dow, date, school }) {
  const [meal, setMeal] = useState('Sáng');
  const dayKey = dow && DAYS.includes(dow) ? dow : 'Thứ 2';

  const mkForm = (m) => ({
    servings: dayData.childrenCount || 50,
    dishName: '',
    selIng: [],
    timePrep: MEAL_TIMES[m].start, timePrepDate: date,
    timeDone: MEAL_TIMES[m].end,   timeDoneDate: date,
    cook: 'Cấp dưỡng', equipment: 'Đầy đủ, sạch', kitchen: 'Đạt chuẩn ATTP',
    sensory: 'Đạt', note: '',
  });

  const [form, setForm] = useState(() => dayData.step2?.meals?.[meal] || mkForm(meal));
  const upd = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const handleMeal = (m) => { setMeal(m); setForm(dayData.step2?.meals?.[m] || mkForm(m)); };

  const dishes = tplName ? (menuTpl[tplName]?.[dayKey]?.[meal] || []) : [];
  const ings   = dayData.step1?.ingredients || [];

  const save = () => {
    update(prev => ({
      ...prev,
      step2: {
        ...prev.step2,
        status: 'completed',
        completedAt: new Date().toISOString(),
        meals: { ...prev.step2?.meals, [meal]: { ...form, savedAt: new Date().toISOString() } },
      },
    }));
    alert(`✅ Đã lưu bản ghi Bước 2 – Bữa ${meal}`);
  };

  const pdf = () => {
    const doc = exportProcessingRecord(dayData, school, date);
    downloadPdf(doc, 'Bien-ban-che-bien');
  };

  return (
    <div className="space-y-3">
      <div className="bg-blue-500 text-white rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ChefHat className="w-6 h-6" />
          <div>
            <h2 className="font-bold text-base">BƯỚC 2: KIỂM TRA CHẾ BIẾN</h2>
            <p className="text-xs opacity-80">{fmtDateVN(date)} · {tplName || 'Chưa có mẫu'}</p>
          </div>
        </div>
        {dayData.step2?.status === 'completed' && <CheckCircle className="w-6 h-6" />}
      </div>

      <SC num="1" title="Thông tin chung">
        <div className="flex items-center gap-4 mb-3 flex-wrap">
          <span className="text-sm text-gray-600">Bữa ăn:</span>
          {MEALS.map(m => (
            <label key={m} className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="b2meal" checked={meal === m} onChange={() => handleMeal(m)} className="accent-blue-500" />
              <span className={`text-sm font-semibold ${meal === m ? 'text-blue-700' : 'text-gray-500'}`}>{MEAL_EMOJI[m]} {m}</span>
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">Số lượng suất ăn:</span>
          <input
            type="number" value={form.servings}
            onChange={e => upd('servings', +e.target.value || 0)}
            className="w-16 text-center border border-blue-200 rounded-lg py-1 text-sm font-bold text-blue-800 outline-none"
          />
          <span className="text-sm text-gray-500">(suất)</span>
        </div>
      </SC>

      <SC num="2" title="Chi tiết món ăn">
        <div className="mb-3">
          <label className="text-xs text-gray-500 mb-1 block">Tên món (lấy từ thực đơn)</label>
          <select
            value={form.dishName}
            onChange={e => upd('dishName', e.target.value)}
            className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm bg-white outline-none"
          >
            <option value="">— Chọn món ăn —</option>
            {dishes.map((d, i) => <option key={i} value={d}>{d}</option>)}
          </select>
        </div>
        {ings.length > 0
          ? <div>
              <p className="text-xs text-gray-500 mb-2">Nguyên liệu chính (Chọn từ Bước 1):</p>
              <div className="flex flex-wrap gap-2">
                {ings.map(ing => {
                  const selected = (form.selIng || []).includes(ing.id);
                  return (
                    <label
                      key={ing.id}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border cursor-pointer text-xs font-semibold transition ${
                        selected ? 'bg-blue-100 border-blue-400 text-blue-800' : 'bg-white border-gray-200 text-gray-600'
                      }`}
                    >
                      <input
                        type="checkbox" checked={selected}
                        onChange={() => upd('selIng', selected
                          ? (form.selIng || []).filter(x => x !== ing.id)
                          : [...(form.selIng || []), ing.id]
                        )}
                        className="accent-blue-500"
                      />
                      {ing.name}
                    </label>
                  );
                })}
              </div>
            </div>
          : <p className="text-xs text-gray-400 italic">Chưa có dữ liệu Bước 1.</p>
        }
      </SC>

      <SC num="3" title="Thời gian (Mặc định – Có thể sửa)">
        <div className="grid grid-cols-2 gap-3">
          {[['timePrep', 'timePrepDate', 'Sơ chế xong'], ['timeDone', 'timeDoneDate', 'Chế biến xong']].map(([tf, df, label]) => (
            <div key={tf}>
              <p className="text-xs text-gray-500 mb-1">{label}</p>
              <div className="space-y-1">
                <input type="time" value={form[tf]} onChange={e => upd(tf, e.target.value)} className="w-full px-2 py-1.5 border border-blue-200 rounded-lg text-sm outline-none" />
                <input type="date" value={form[df]} onChange={e => upd(df, e.target.value)} className="w-full px-2 py-1 border border-blue-200 rounded-lg text-xs outline-none" />
              </div>
            </div>
          ))}
        </div>
      </SC>

      <SC num="4" title="Điều kiện vệ sinh (Mặc định: ĐẠT)">
        <div className="space-y-2">
          {[['cook', 'Người chế biến', COOK_OPTIONS], ['equipment', 'Trang thiết bị', EQUIPMENT_OPTIONS], ['kitchen', 'Khu vực bếp', KITCHEN_OPTIONS]].map(([f, label, opts]) => (
            <div key={f} className="flex items-center gap-2">
              <span className="text-xs text-gray-500 w-28 shrink-0">– {label}:</span>
              <select value={form[f]} onChange={e => upd(f, e.target.value)} className="flex-1 min-w-0 px-2 py-1.5 border border-blue-200 rounded-lg text-sm bg-white outline-none">
                {opts.map(o => <option key={o}>{o}</option>)}
              </select>
            </div>
          ))}
        </div>
      </SC>

      <SC num="5" title="Kiểm tra cảm quan">
        <div className="flex items-center gap-4 mb-3">
          <span className="text-sm text-gray-600">Kết quả:</span>
          {['Đạt', 'Không đạt'].map(o => (
            <label key={o} className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="b2sens" checked={form.sensory === o} onChange={() => upd('sensory', o)} className="accent-blue-500" />
              <span className={`text-sm font-semibold ${form.sensory === o ? (o === 'Đạt' ? 'text-green-700' : 'text-red-700') : 'text-gray-400'}`}>
                {o === 'Đạt' ? '● ĐẠT' : '○ KHÔNG ĐẠT'}
              </span>
            </label>
          ))}
        </div>
        <input
          value={form.note}
          onChange={e => upd('note', e.target.value)}
          placeholder="Ghi chú / Xử lý..."
          className="w-full px-3 py-2 border border-blue-200 rounded-lg text-sm outline-none"
        />
      </SC>

      <div className="flex gap-2">
        <button onClick={save} className="flex-1 py-4 bg-blue-600 text-white rounded-2xl font-bold text-base hover:bg-blue-700 flex items-center justify-center gap-3 shadow-lg">
          <Save className="w-5 h-5" /> LƯU BẢN GHI
        </button>
        <button onClick={pdf} className="px-5 py-4 bg-orange-100 text-orange-700 rounded-2xl hover:bg-orange-200 flex items-center gap-2 font-semibold">
          <FileText className="w-5 h-5" /> PDF
        </button>
      </div>
    </div>
  );
}
