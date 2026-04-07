import { Link } from 'react-router-dom';

export default function AuthFormShell({ title, subtitle, alternateLabel, alternateHref, children }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="panel w-full max-w-md p-8 shadow-[0_32px_120px_rgba(15,23,42,0.45)]">
        <p className="text-xs uppercase tracking-[0.3em] text-sky-300">PriceOptima</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-400">{subtitle}</p>
        <div className="mt-6">{children}</div>
        {alternateLabel ? (
          <p className="mt-6 text-sm text-slate-400">
            <Link className="text-sky-300 hover:text-sky-200" to={alternateHref}>
              {alternateLabel}
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
