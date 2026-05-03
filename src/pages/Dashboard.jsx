import { AlertCircle, Clock, CheckCircle, PackageCheck, ChefHat, ShieldCheck, Archive } from 'lucide-react';

export default function Dashboard({ dayData, expiryAlerts, weekNum, tplName, setSection }) {
  const steps = [
    { key: 'step1', label: 'Nhập kho', icon: PackageCheck, cls: 'bg-blue-50   border-blue-200   text-blue-900'   },
    { key: 'step2', label: 'Chế biến', icon: ChefHat,      cls: 'bg-green-50  border-green-200  text-green-900'  },
    { key: 'step3', label: 'Trước ăn', icon: ShieldCheck,  cls: 'bg-purple-50 border-purple-200 text-purple-900' },
    { key: 'step4', label: 'Lưu mẫu',  icon: Archive,      cls: 'bg-orange-50 border-orange-200 text-orange-900' },
  ];
  const done = steps.filter(s => dayData[s.key]?.status === 'completed').length;

  return (
    <div className="space-y-4">
      {expiryAlerts.length > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-red-900 text-sm">⏰ CẦN HỦY MẪU NGAY!</p>
            {expiryAlerts.map((a, i) => (
              <p key={i} className="text-xs text-red-700">{a.date} · Bữa {a.meal}</p>
            ))}
            <button
              onClick={() => setSection('step4')}
              className="text-xs font-semibold text-red-700 underline mt-1"
            >
              → Vào Bước 4
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-orange-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-bold text-orange-900">Tiến độ hôm nay</h2>
          <span className="text-3xl font-bold text-orange-500">{done}/4</span>
        </div>
        <div className="w-full bg-orange-100 rounded-full h-2 mb-4">
          <div className="bg-orange-500 h-2 rounded-full transition-all" style={{ width: `${done * 25}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {steps.map(s => {
            const status = dayData[s.key]?.status;
            return (
              <button
                key={s.key}
                onClick={() => setSection(s.key)}
                className={`${s.cls} border rounded-xl p-4 text-left hover:shadow-md transition active:scale-95`}
              >
                <div className="flex items-center justify-between mb-2">
                  <s.icon className="w-5 h-5" />
                  {status === 'completed'
                    ? <CheckCircle className="w-4 h-4 text-green-500" />
                    : status === 'in-progress'
                    ? <Clock className="w-4 h-4 text-blue-400" />
                    : <AlertCircle className="w-4 h-4 text-gray-300" />}
                </div>
                <p className="font-semibold text-sm">{s.label}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {status === 'completed' ? '✓ Hoàn thành' : status === 'in-progress' ? 'Đang làm' : 'Chưa bắt đầu'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { v: weekNum || '—', l: 'Tuần học' },
          { v: dayData.childrenCount || 50, l: 'Số trẻ' },
          { v: tplName || 'N/A', l: 'Thực đơn', sm: true },
        ].map(({ v, l, sm }) => (
          <div key={l} className="bg-white rounded-xl p-4 text-center border border-orange-100 shadow-sm">
            <p className={`font-bold text-orange-500 ${sm ? 'text-sm' : 'text-2xl'}`}>{v}</p>
            <p className="text-xs text-gray-500 mt-1">{l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
