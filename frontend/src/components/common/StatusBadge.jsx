function StatusBadge({ status }) {
  const normalized = status?.toLowerCase();

  const styles = {
    completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    purchased: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
    pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
    needed: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  };

  const dotColors = {
    completed: 'bg-emerald-500',
    purchased: 'bg-emerald-500',
    pending: 'bg-amber-500',
    needed: 'bg-slate-400',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        styles[normalized] || styles.needed
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[normalized] || dotColors.needed}`} />
      {status}
    </span>
  );
}

export default StatusBadge;
