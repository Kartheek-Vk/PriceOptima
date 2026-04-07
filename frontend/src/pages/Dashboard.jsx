import { useCallback, useEffect, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import KpiCard from '../components/ui/KpiCard.jsx';
import SectionCard from '../components/ui/SectionCard.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import LoadingState from '../components/ui/LoadingState.jsx';
import { apiClient } from '../services/api.js';
import useJobPoller from '../hooks/useJobPoller.js';
import { currency, shortDate } from '../utils/formatters.js';

export default function Dashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [asyncJobId, setAsyncJobId] = useState(null);
  const [asyncTrendData, setAsyncTrendData] = useState(null);

  const loadData = useCallback(async () => {
    const [dashboardResponse, alertsResponse] = await Promise.all([
      apiClient.analytics.dashboard({ rangeDays: 30 }),
      apiClient.alerts.list({ page: 1, limit: 5, sort: '-createdAt' })
    ]);

    setDashboard(dashboardResponse.data.data);
    setAlerts(alertsResponse.data.data);
  }, []);

  useEffect(() => {
    loadData().catch(() => undefined);
  }, [loadData]);

  useJobPoller(asyncJobId, (job) => {
    setAsyncTrendData(job.result?.series || []);
  });

  const requestHeavyTrendJob = async () => {
    const response = await apiClient.analytics.trendsJob({ rangeDays: 180, category: null });
    setAsyncJobId(response.data.data.jobId);
  };

  if (!dashboard) {
    return <LoadingState label="Loading dashboard analytics..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-slate-500">Workspace Overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Run retail operations with one shared view</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">
            Review commercial performance, watch live operational risk, and launch deeper analysis without leaving the operating shell.
          </p>
        </div>
        <button className="btn-secondary inline-flex w-fit items-center gap-2" type="button" onClick={requestHeavyTrendJob}>
          Run 180-Day Async Trend Job
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <KpiCard title="Revenue" value={dashboard.revenue} isCurrency tone="sky" />
        <KpiCard title="Margin" value={dashboard.margin} isCurrency tone="emerald" />
        <KpiCard title="Units Sold" value={dashboard.unitsSold} tone="violet" />
        <KpiCard title="Unread Alerts" value={dashboard.unreadAlerts} tone="amber" />
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1.35fr_0.95fr]">
        <SectionCard title="Demand Pulse" subtitle="Revenue and unit demand over the current 30-day working window.">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dashboard.demandTrend}>
                <defs>
                  <linearGradient id="trendFillDashboard" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.55} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                <XAxis dataKey="date" tickFormatter={shortDate} stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Area dataKey="revenue" fill="url(#trendFillDashboard)" stroke="#38bdf8" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          {asyncTrendData ? <p className="mt-4 text-sm text-emerald-300">Async trend job finished with {asyncTrendData.length} points.</p> : null}
        </SectionCard>

        <SectionCard title="Live Alerts" subtitle="Unread issues and recent operational signals that deserve attention.">
          <div className="space-y-3">
            {alerts.map((alert) => (
              <div key={alert._id} className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4 transition hover:bg-white/[0.05]">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{alert.message}</p>
                  <span className="rounded-full border border-rose-400/20 bg-rose-500/12 px-3 py-1 text-xs text-rose-200">{alert.severity}</span>
                </div>
                <p className="mt-2 text-sm text-slate-400">{alert.type}</p>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[1fr_1fr]">
        <SectionCard title="Top Products" subtitle="Highest revenue contributors over the active analysis window.">
          <DataTable
            columns={[
              { key: 'name', label: 'Product' },
              { key: 'revenue', label: 'Revenue', render: (row) => currency(row.revenue) },
              { key: 'unitsSold', label: 'Units Sold' }
            ]}
            rows={dashboard.topProducts}
          />
        </SectionCard>

        <SectionCard title="Revenue Mix" subtitle="Relative contribution across the strongest products in the current window.">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dashboard.topProducts} layout="vertical">
                <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                <XAxis stroke="#94a3b8" type="number" />
                <YAxis dataKey="name" stroke="#94a3b8" type="category" width={120} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#8b5cf6" radius={[0, 10, 10, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
