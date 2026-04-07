export default function LoadingState({ label = 'Loading...' }) {
  return (
    <div className="rounded-[1.5rem] border border-dashed border-white/10 bg-white/[0.03] p-6 text-sm text-slate-400">
      {label}
    </div>
  );
}
