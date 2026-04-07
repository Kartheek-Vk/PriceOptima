import DemandPanel from '../../components/DemandPanel';
import PredictionHistoryTable from '../../components/PredictionHistoryTable';
import PricePanel from '../../components/PricePanel';

const navigationItems = [
  { label: 'Dashboard', value: 'Overview', active: true },
  { label: 'Demand AI', value: 'Forecasting' },
  { label: 'Pricing AI', value: 'Optimization' },
  { label: 'History', value: 'Predictions' }
];

const spotlightItems = [
  { label: 'AI Modules', value: '2 Active' },
  { label: 'Prediction Feed', value: 'Live Sync' },
  { label: 'History View', value: 'Paginated' }
];

export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100">
      <div className="relative mx-auto flex min-h-screen w-full max-w-[1600px]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(59,130,246,0.14),transparent_28%),radial-gradient(circle_at_top_right,rgba(139,92,246,0.16),transparent_24%)]" />

        <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-slate-950/40 backdrop-blur xl:block">
          <div className="sticky top-0 flex h-screen flex-col px-6 py-8">
            <div className="rounded-xl border border-white/10 bg-white/5 p-5 shadow-md">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-lg font-bold text-white shadow-md shadow-blue-950/30">
                AI
              </div>
              <h1 className="mt-4 text-xl font-bold text-white">Retail Intelligence</h1>
              <p className="mt-2 text-sm text-slate-400">
                Premium command center for AI-powered demand and pricing decisions.
              </p>
            </div>

            <nav className="mt-8 space-y-3">
              {navigationItems.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-xl border px-4 py-3 transition duration-200 ${
                    item.active
                      ? 'border-blue-400/30 bg-gradient-to-r from-blue-500/15 to-violet-500/15 text-white shadow-md shadow-blue-950/20'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:scale-[1.01] hover:border-white/15 hover:bg-white/10'
                  }`}
                >
                  <div className="text-sm font-semibold">{item.label}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-500">{item.value}</div>
                </div>
              ))}
            </nav>

            <div className="mt-auto rounded-xl border border-white/10 bg-gradient-to-br from-blue-500/10 to-violet-500/10 p-5 shadow-md">
              <div className="text-xs font-medium uppercase tracking-[0.24em] text-blue-200">System Snapshot</div>
              <div className="mt-4 space-y-3">
                {spotlightItems.map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">{item.label}</span>
                    <span className="font-semibold text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        <main className="relative flex-1">
          <div className="px-5 py-6 sm:px-8 sm:py-8 xl:px-10 xl:py-10">
            <header className="rounded-xl border border-white/10 bg-white/5 p-6 shadow-md backdrop-blur">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-300">
                    AI SaaS Dashboard
                  </div>
                  <h2 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                    Predict demand, optimize pricing, and track every model decision.
                  </h2>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400 sm:text-base">
                    Align retail operations with real-time AI insights through a polished command surface built for forecasting, pricing, and prediction traceability.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {spotlightItems.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3 text-sm shadow-md transition duration-200 hover:scale-[1.02] hover:border-white/15"
                    >
                      <div className="text-slate-500">{item.label}</div>
                      <div className="mt-2 font-semibold text-white">{item.value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </header>

            <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-12">
              <div className="xl:col-span-6">
                <DemandPanel />
              </div>
              <div className="xl:col-span-6">
                <PricePanel />
              </div>
              <div className="xl:col-span-12">
                <PredictionHistoryTable />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
