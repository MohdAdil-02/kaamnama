export default function WorkerStats({ stats = [] }) {
  return (
    <div className="grid gap-3 sm:gap-4 [grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr))]">
      {stats.map(({ label, value, icon: Icon, tone = 'text-primary bg-primary-light' }) => (
        <div key={label} className="card p-5">
          <div className={`mb-3 inline-flex rounded-lg p-2 ${tone}`}><Icon size={20} /></div>
          <p className="text-3xl font-semibold tabular-nums">{value ?? '—'}</p>
          <p className="text-sm text-ink-muted">{label}</p>
        </div>
      ))}
    </div>
  );
}
