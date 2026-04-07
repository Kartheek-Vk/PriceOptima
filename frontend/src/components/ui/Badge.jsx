export default function Badge({ children, tone = 'slate' }) {
  const classes = {
    slate: 'border-white/8 bg-white/[0.06] text-slate-200',
    sky: 'border-sky-400/20 bg-sky-500/15 text-sky-200',
    amber: 'border-amber-400/20 bg-amber-500/15 text-amber-200',
    red: 'border-rose-400/20 bg-rose-500/15 text-rose-200',
    emerald: 'border-emerald-400/20 bg-emerald-500/15 text-emerald-200'
  };

  return <span className={`rounded-full border px-3 py-1 text-xs font-medium ${classes[tone]}`}>{children}</span>;
}
