import { useState } from 'react';
import { Plus, Trash2, CheckCircle } from 'lucide-react';
import { DAYS, MEALS, UNITS, MEAL_EMOJI } from '../constants';
import { makeEmptyMenuTpl, makeEmptyIngTpl } from '../lib/templates';

export default function Config({ menuTpl, setMenuTpl, ingTpl, setIngTpl, schedule, setSchedule, school, setSchool }) {
  const [tab, setTab]           = useState('menu');
  const [tpl, setTpl]           = useState(() => Object.keys(menuTpl)[0] || 'Mẫu 1');
  const [day, setDay]           = useState('Thứ 2');
  const [meal, setMeal]         = useState('Sáng');
  const [newTplName, setNewTplName] = useState('');
  const [newWeek, setNewWeek]   = useState({
    weekNum: '', startDate: '', endDate: '',
    template: Object.keys(menuTpl)[0] || 'Mẫu 1',
  });

  const tplNames = Object.keys(menuTpl);

  const addTpl = () => {
    const name = newTplName.trim();
    if (!name) { alert('Nhập tên mẫu'); return; }
    if (menuTpl[name]) { alert(`Mẫu "${name}" đã tồn tại`); return; }
    setMenuTpl(prev => ({ ...prev, [name]: makeEmptyMenuTpl() }));
    setIngTpl(prev => ({ ...prev, [name]: makeEmptyIngTpl() }));
    setTpl(name);
    setNewTplName('');
  };

  const deleteTpl = (name) => {
    if (tplNames.length <= 1) { alert('Phải giữ ít nhất 1 mẫu.'); return; }
    if (!window.confirm(`Xóa mẫu "${name}"? Hành động không thể hoàn tác.`)) return;
    setMenuTpl(prev => { const n = { ...prev }; delete n[name]; return n; });
    setIngTpl(prev => { const n = { ...prev }; delete n[name]; return n; });
    if (tpl === name) setTpl(tplNames.find(k => k !== name));
  };

  // ---- Menu template ----
  const menuDishes = menuTpl[tpl]?.[day]?.[meal] || [];
  const mutateMenu = (fn) => setMenuTpl(prev => {
    const next = JSON.parse(JSON.stringify(prev));
    if (!next[tpl]) next[tpl] = makeEmptyMenuTpl();
    if (!next[tpl][day]) next[tpl][day] = {};
    next[tpl][day][meal] = fn(next[tpl][day][meal] || []);
    return next;
  });

  // ---- Ingredient template ----
  const ingList = ingTpl[tpl]?.[day] || [];
  const mutateIng = (fn) => setIngTpl(prev => {
    const next = JSON.parse(JSON.stringify(prev));
    if (!next[tpl]) next[tpl] = makeEmptyIngTpl();
    next[tpl][day] = fn(next[tpl][day] || []);
    return next;
  });

  const addWeek = () => {
    if (!newWeek.weekNum || !newWeek.startDate || !newWeek.endDate) {
      alert('Điền đầy đủ thông tin tuần'); return;
    }
    setSchedule(prev =>
      [...prev.filter(w => w.weekNum !== +newWeek.weekNum), { ...newWeek, weekNum: +newWeek.weekNum }]
        .sort((a, b) => a.weekNum - b.weekNum)
    );
    setNewWeek({ weekNum: '', startDate: '', endDate: '', template: tplNames[0] });
  };

  const TplSelector = (
    <div className="space-y-2 mb-3">
      <div className="flex flex-wrap gap-2 items-center">
        {tplNames.map(t => (
          <div key={t} className="flex items-center gap-0.5">
            <button
              onClick={() => setTpl(t)}
              className={`py-1.5 px-3 rounded-xl text-sm font-semibold transition ${
                tpl === t ? 'bg-orange-500 text-white' : 'bg-white border-2 border-orange-200 text-orange-800'
              }`}
            >
              {t}
            </button>
            {tplNames.length > 1 && (
              <button onClick={() => deleteTpl(t)} className="text-red-300 hover:text-red-500 p-0.5 ml-0.5">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
        <div className="flex items-center gap-1">
          <input
            value={newTplName}
            onChange={e => setNewTplName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && addTpl()}
            placeholder="Tên mẫu mới..."
            className="w-28 px-2.5 py-1.5 text-sm border border-dashed border-orange-400 rounded-xl outline-none focus:border-orange-500"
          />
          <button
            onClick={addTpl}
            className="py-1.5 px-2.5 bg-orange-100 text-orange-700 rounded-xl text-sm font-semibold hover:bg-orange-200 flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm
          </button>
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {DAYS.map(d => (
          <button
            key={d}
            onClick={() => setDay(d)}
            className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              day === d ? 'bg-orange-400 text-white' : 'bg-white border border-orange-200 text-orange-700'
            }`}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl px-4 py-2.5 shadow-sm border border-orange-100 flex items-center gap-3">
        <span className="text-sm font-semibold text-gray-700 shrink-0">Tên trường:</span>
        <input
          value={school}
          onChange={e => setSchool(e.target.value)}
          className="flex-1 px-3 py-1.5 border border-orange-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-orange-400"
        />
      </div>

      <div className="flex bg-white rounded-xl border border-orange-200 overflow-hidden shadow-sm">
        {[['menu', '🍽️', 'Thực đơn'], ['ing', '🥦', 'Nguyên liệu'], ['weeks', '📅', 'Lịch tuần']].map(([id, emoji, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 py-2.5 flex flex-col items-center gap-0.5 font-semibold transition text-xs ${tab === id ? 'bg-orange-500 text-white' : 'text-gray-600 hover:bg-orange-50'}`}
          >
            <span className="text-base leading-none">{emoji}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'menu' && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-100 space-y-3">
          <p className="text-xs text-gray-500">Chỉ nhập <strong>tên món ăn</strong> — không cần số lượng</p>
          {TplSelector}
          <div className="flex gap-2 mb-2">
            {MEALS.map(m => (
              <button
                key={m}
                onClick={() => setMeal(m)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition ${
                  meal === m ? 'bg-orange-100 text-orange-800 border-2 border-orange-400' : 'bg-white border border-gray-200 text-gray-600'
                }`}
              >
                {MEAL_EMOJI[m]} {m}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{tpl} · {day} · {meal} ({menuDishes.length} món)</span>
            <button
              onClick={() => mutateMenu(p => [...p, ''])}
              className="flex items-center gap-1 text-xs px-2.5 py-1 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm
            </button>
          </div>
          {menuDishes.length === 0
            ? <div className="text-center py-5 text-xs text-gray-400 bg-gray-50 rounded-lg">Chưa có món. Nhấn "Thêm" để nhập.</div>
            : <div className="space-y-1.5">
                {menuDishes.map((name, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-xs text-gray-400 w-5 text-center">{i + 1}</span>
                    <input
                      value={name}
                      onChange={e => mutateMenu(p => p.map((d, j) => j === i ? e.target.value : d))}
                      placeholder="Tên món ăn..."
                      className="flex-1 px-2.5 py-1.5 text-sm border border-orange-200 rounded-lg outline-none focus:ring-1 focus:ring-orange-400"
                    />
                    <button onClick={() => mutateMenu(p => p.filter((_, j) => j !== i))} className="text-red-400 p-1">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
          }
          {menuDishes.length > 0 && (
            <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Tự động lưu</p>
          )}
        </div>
      )}

      {tab === 'ing' && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-100 space-y-3">
          <p className="text-xs text-gray-500">Mẫu nguyên liệu <strong>cả ngày</strong> — dùng để tải nhanh vào Bước 1</p>
          {TplSelector}
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">{tpl} · {day} ({ingList.length} nguyên liệu)</span>
            <button
              onClick={() => mutateIng(p => [...p, { id: Date.now(), name: '', quantity: '', unit: 'kg', supplier: '' }])}
              className="flex items-center gap-1 text-xs px-2.5 py-1 bg-orange-500 text-white rounded-lg hover:bg-orange-600"
            >
              <Plus className="w-3.5 h-3.5" /> Thêm
            </button>
          </div>
          {ingList.length === 0
            ? <div className="text-center py-5 text-xs text-gray-400 bg-gray-50 rounded-lg">Chưa có nguyên liệu. Nhấn "Thêm" để nhập.</div>
            : <div className="space-y-2">
                {ingList.map((item, i) => (
                  <div key={item.id} className="border border-orange-100 rounded-xl p-2.5 bg-orange-50">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs text-orange-600 font-bold w-5">{i + 1}.</span>
                      <input
                        value={item.name}
                        onChange={e => mutateIng(p => p.map(x => x.id === item.id ? { ...x, name: e.target.value } : x))}
                        placeholder="Tên nguyên liệu"
                        className="flex-1 px-2 py-1 text-sm border border-orange-200 rounded bg-white outline-none"
                      />
                      <button onClick={() => mutateIng(p => p.filter(x => x.id !== item.id))} className="text-red-400 p-0.5">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 pl-7">
                      <input
                        type="number"
                        value={item.quantity}
                        onChange={e => mutateIng(p => p.map(x => x.id === item.id ? { ...x, quantity: e.target.value } : x))}
                        placeholder="KL"
                        className="w-16 px-2 py-1 text-xs border border-orange-200 rounded bg-white outline-none text-center"
                      />
                      <select
                        value={item.unit}
                        onChange={e => mutateIng(p => p.map(x => x.id === item.id ? { ...x, unit: e.target.value } : x))}
                        className="px-2 py-1 text-xs border border-orange-200 rounded bg-white"
                      >
                        {UNITS.map(u => <option key={u}>{u}</option>)}
                      </select>
                      <input
                        value={item.supplier || ''}
                        onChange={e => mutateIng(p => p.map(x => x.id === item.id ? { ...x, supplier: e.target.value } : x))}
                        placeholder="NCC..."
                        className="flex-1 px-2 py-1 text-xs border border-orange-200 rounded bg-white outline-none"
                      />
                    </div>
                  </div>
                ))}
              </div>
          }
          {ingList.length > 0 && (
            <p className="text-xs text-green-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Tự động lưu</p>
          )}
        </div>
      )}

      {tab === 'weeks' && (
        <div className="space-y-4">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-100">
            <h3 className="font-bold text-orange-900 mb-3 text-sm">➕ Thêm tuần học</h3>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Số tuần (1–37)</label>
                <input
                  type="number" min="1" max="37"
                  value={newWeek.weekNum}
                  onChange={e => setNewWeek({ ...newWeek, weekNum: e.target.value })}
                  placeholder="1"
                  className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Mẫu thực đơn</label>
                <select
                  value={newWeek.template}
                  onChange={e => setNewWeek({ ...newWeek, template: e.target.value })}
                  className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm bg-white outline-none"
                >
                  {tplNames.map(n => <option key={n}>{n}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mb-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Ngày bắt đầu</label>
                <input
                  type="date" value={newWeek.startDate}
                  onChange={e => setNewWeek({ ...newWeek, startDate: e.target.value })}
                  className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">Ngày kết thúc</label>
                <input
                  type="date" value={newWeek.endDate}
                  onChange={e => setNewWeek({ ...newWeek, endDate: e.target.value })}
                  className="w-full px-3 py-2 border border-orange-200 rounded-lg text-sm outline-none"
                />
              </div>
            </div>
            <button onClick={addWeek} className="w-full bg-orange-500 text-white py-2.5 rounded-lg font-semibold text-sm hover:bg-orange-600">
              Thêm vào lịch
            </button>
          </div>

          <div className="bg-white rounded-xl p-4 shadow-sm border border-orange-100">
            <h3 className="font-bold text-orange-900 mb-3 text-sm">Lịch đã thiết lập ({schedule.length}/37)</h3>
            {schedule.length === 0
              ? <p className="text-gray-400 text-sm text-center py-4">Chưa có tuần nào.</p>
              : <div className="space-y-2 max-h-64 overflow-y-auto">
                  {schedule.map(w => (
                    <div key={w.weekNum} className="flex items-center justify-between p-2.5 bg-orange-50 rounded-lg">
                      <div>
                        <p className="font-semibold text-sm text-orange-900">Tuần {w.weekNum} · {w.template}</p>
                        <p className="text-xs text-gray-500">{w.startDate} → {w.endDate}</p>
                      </div>
                      <button onClick={() => setSchedule(prev => prev.filter(x => x.weekNum !== w.weekNum))} className="text-red-400 p-1">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
      )}
    </div>
  );
}
