export default function SectionCard({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`panel overflow-hidden p-5 ${className}`}>
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-white/6 pb-4">
        <div>
          <h2 className="text-lg font-semibold text-white">{title}</h2>
          {subtitle ? <p className="mt-1 text-sm leading-6 text-slate-400">{subtitle}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}
