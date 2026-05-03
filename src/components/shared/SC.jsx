export default function SC({ num, title, children }) {
  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
        {num}. {title}
      </h3>
      {children}
    </div>
  );
}
