function StatCard({ title, value, subtitle, icon: Icon, tone = 'emerald' }) {
  const toneClasses = {
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    slate: 'bg-slate-100 text-slate-700 ring-slate-200/80',
    amber: 'bg-amber-50 text-amber-600 ring-amber-100',
    teal: 'bg-teal-50 text-teal-600 ring-teal-100',
  };

  return (
    <div className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-xs transition-all duration-200 hover:shadow-md hover:border-slate-300/80">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${toneClasses[tone] || toneClasses.emerald}`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {subtitle && <p className="mt-3 text-xs font-medium text-slate-400">{subtitle}</p>}
    </div>
  );
}

export default StatCard;
