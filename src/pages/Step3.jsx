import { useState } from 'react';
import { ShieldCheck, Save, CheckCircle, FileText } from 'lucide-react';
import SC from '../components/shared/SC';
import { DAYS, MEALS, MEAL_EMOJI, STEP3_DEFAULTS } from '../constants';
import { fmtDateVN } from '../lib/helpers';
import { exportInspectionForm, downloadPdf } from '../lib/PdfExporter';

export default function Step3({ dayData, update, menuTpl, tplName, dow, school, date }) {
  const [meal, setMeal] = useState('Sáng');
  const dayKey = dow && DAYS.includes(dow) ? dow : 'Thứ 2';

  const mkForm = (m) => ({
    servings: dayData.childrenCount || 50,
    timeDone: STEP3_DEFAULTS[m].done,
    timeServe: STEP3_DEFAULTS[m].serve,
    sensory: 'Đạt', utensils: 'Sạch', allow: true,
  });

  const [form, setForm] = useState(() => dayData.step3?.meals?.[meal] || mkForm(meal));
  const upd = (f, v) => setForm(p => ({ ...p, [f]: v }));
  const handleMeal = (m) => { setMeal(m); setForm(dayData.step3?.meals?.[m] || mkForm(m)); };
  const dishes = tplName ? (menuTpl[tplName]?.[dayKey]?.[meal] || []) : [];

  const save = () => {
    update(prev => ({
      ...prev,
      step3: {
        ...prev.step3,
        status: 'completed',
        completedAt: new Date().toISOString(),
        meals: { ...prev.step3?.meals, [meal]: { ...form, savedAt: new Date().toISOString() } },
      },
    }));
    alert(`✅ Đã lưu bản ghi Bước 3 – Bữa ${meal}`);
  };

  const pdf = () => {
    const doc = exportInspectionForm(dayData, school, date, dayData.childrenCount || 50);
    downloadPdf(doc, 'So-kiem-nghiem-3-buoc');
  };

  return (
    <div className="space-y-3">
      <div className="bg-purple-500 text-white rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldCheck className="w-6 h-6" />
          <div>
            <h2 className="font-bold text-base">BƯỚC 3: KIỂM TRA TRƯỚC KHI ĂN</h2>
            <p className="text-xs opacity-80">{fmtDateVN(date)} · {tplName || 'Chưa có mẫu'}</p>
          </div>
        </div>
        {dayData.step3?.status === 'completed' && <CheckCircle className="w-6 h-6" />}
      </div>

      <SC num="1" title="Thông tin chung">
        <div className="flex items-center gap-4 mb-3 flex-wrap">
          <span className="text-sm text-gray-600">Bữa ăn:</span>
          {MEALS.map(m => (
            <label key={m} className="flex items-center gap-1.5 cursor-pointer">
              <input type="radio" name="b3meal" checked={meal === m} onChange={() => handleMeal(m)} className="accent-purple-500" />
              <span className={`text-sm font-semibold ${meal === m ? 'text-purple-700' : 'text-gray-500'}`}>{MEAL_EMOJI[m]} {m}</span>
            </label>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">Số lượng suất ăn:</span>
          <input
            type="number" value={form.servings}
            onChange={e => upd('servings', +e.target.value || 0)}
            className="w-16 text-center border border-purple-200 rounded-lg py-1 text-sm font-bold text-purple-800 outline-none"
          />
          <span className="text-sm text-gray-500">(suất)</span>
        </div>
      </SC>

      <SC num="2" title="Danh sách món ăn (Tự động nạp)">
        {!dishes.length
          ? <p className="text-sm text-gray-400 italic">Chưa có thực đơn. Vào Cấu hình → Thực đơn mẫu để nhập.</p>
          : <div className="space-y-1.5">
              {dishes.map((d, i) => (
                <label key={i} className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" defaultChecked className="accent-purple-500" />
                  <span className="text-sm text-gray-800">{d}</span>
                </label>
              ))}
            </div>
        }
      </SC>

      <SC num="3" title="Thời gian (Mặc định – Có thể sửa)">
        <div className="space-y-2">
          {[['timeDone', 'Thời gian nấu xong'], ['timeServe', 'Thời gian bắt đầu ăn']].map(([f, label]) => (
            <div key={f} className="flex items-center gap-3">
              <span className="text-sm text-gray-600 w-40 shrink-0">{label}:</span>
              <input type="time" value={form[f]} onChange={e => upd(f, e.target.value)} className="px-3 py-1.5 border border-purple-200 rounded-lg text-sm outline-none" />
            </div>
          ))}
        </div>
      </SC>

      <SC num="4" title="Kiểm tra cảm quan">
        <div className="space-y-3">
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-gray-600 w-36 shrink-0">– Màu sắc, mùi vị:</span>
            {['Đạt', 'Không đạt'].map(o => (
              <label key={o} className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="b3sens" checked={form.sensory === o} onChange={() => upd('sensory', o)} className="accent-purple-500" />
                <span className={`text-sm font-semibold ${form.sensory === o ? (o === 'Đạt' ? 'text-green-700' : 'text-red-700') : 'text-gray-400'}`}>
                  {o === 'Đạt' ? '● Đạt' : '○ K.Đạt'}
                </span>
              </label>
            ))}
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm text-gray-600 w-36 shrink-0">– Dụng cụ chia ăn:</span>
            {['Sạch', 'Bẩn'].map(o => (
              <label key={o} className="flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="b3uten" checked={form.utensils === o} onChange={() => upd('utensils', o)} className="accent-purple-500" />
                <span className={`text-sm font-semibold ${form.utensils === o ? (o === 'Sạch' ? 'text-green-700' : 'text-red-700') : 'text-gray-400'}`}>
                  {o === 'Sạch' ? '● Sạch' : '○ Bẩn'}
                </span>
              </label>
            ))}
          </div>
        </div>
      </SC>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">5. Kết luận</h3>
        <div className="space-y-2">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="b3allow" checked={form.allow} onChange={() => upd('allow', true)} className="accent-green-600 w-5 h-5" />
            <span className={`font-bold text-lg ${form.allow ? 'text-green-700' : 'text-gray-400'}`}>● CHO PHÉP ĂN</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="radio" name="b3allow" checked={!form.allow} onChange={() => upd('allow', false)} className="accent-red-600 w-5 h-5" />
            <span className={`font-bold text-lg ${!form.allow ? 'text-red-700' : 'text-gray-400'}`}>○ KHÔNG CHO PHÉP</span>
          </label>
          {!form.allow && <p className="text-red-600 text-sm font-semibold mt-1">⚠️ Thực phẩm cần hủy bỏ ngay!</p>}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={save} className="flex-1 py-4 bg-purple-600 text-white rounded-2xl font-bold hover:bg-purple-700 flex items-center justify-center gap-2 shadow-lg">
          <Save className="w-5 h-5" /> LƯU BẢN GHI
        </button>
        <button onClick={pdf} className="px-5 py-4 bg-orange-100 text-orange-700 rounded-2xl hover:bg-orange-200 flex items-center gap-2 font-semibold">
          <FileText className="w-5 h-5" /> PDF
        </button>
      </div>
    </div>
  );
}
