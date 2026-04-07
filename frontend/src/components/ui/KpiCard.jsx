import { currency } from '../../utils/formatters.js';

export default function KpiCard({ title, value, tone = 'sky', isCurrency = false }) {
  const classes = {
    sky: 'from-sky-500/18 via-slate-950/85 to-slate-950 border-sky-400/25',
    violet: 'from-violet-500/18 via-slate-950/85 to-slate-950 border-violet-400/25',
    emerald: 'from-emerald-500/18 via-slate-950/85 to-slate-950 border-emerald-400/25',
    amber: 'from-amber-500/18 via-slate-950/85 to-slate-950 border-amber-400/25'
  };

  return (
    <div className={`panel border bg-gradient-to-br p-5 ${classes[tone]}`}>
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-slate-400">{title}</p>
        <span className="inline-flex h-2.5 w-2.5 rounded-full bg-white/50" />
      </div>
      <p className="mt-4 text-3xl font-semibold tracking-tight text-white">{isCurrency ? currency(value) : value}</p>
    </div>
  );
}
