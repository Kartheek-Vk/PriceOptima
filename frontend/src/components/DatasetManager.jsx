import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../services/api.js';
import { currency, fullDate } from '../utils/formatters.js';
import LoadingState from './ui/LoadingState.jsx';
import SectionCard from './ui/SectionCard.jsx';

const emptyForm = {
  product: '',
  category: 'Beverages',
  price: 0,
  stock: 0,
  event: 'Normal Day',
  sales: 0
};

export default function DatasetManager() {
  const [form, setForm] = useState(emptyForm);
  const [rows, setRows] = useState([]);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadRows = useCallback(async () => {
    const response = await apiClient.datasets.list({ page: 1, limit: 50, sort: '-createdAt' });
    setRows(response.data.data);
  }, []);

  const loadAnalysis = useCallback(async () => {
    const response = await apiClient.datasets.analyze({});
    setAnalysis(response.data.data);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      await Promise.all([loadRows(), loadAnalysis()]);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load datasets.');
    } finally {
      setLoading(false);
    }
  }, [loadAnalysis, loadRows]);

  useEffect(() => {
    refresh().catch(() => undefined);
  }, [refresh]);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      await apiClient.datasets.create({
        product: form.product,
        category: form.category,
        price: Number(form.price),
        stock: Number(form.stock),
        event: form.event,
        sales: Number(form.sales)
      });
      setForm(emptyForm);
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to add dataset row.');
    } finally {
      setSaving(false);
    }
  };

  const confirmRow = async (id) => {
    try {
      await apiClient.datasets.confirm(id);
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to confirm dataset row.');
    }
  };

  const deleteRow = async (id) => {
    try {
      await apiClient.datasets.remove(id);
      await refresh();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete dataset row.');
    }
  };

  if (loading) {
    return <LoadingState label="Loading dataset manager..." />;
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
        <SectionCard title="Dataset Manager" subtitle="Add, confirm, and delete dataset rows directly from the workspace.">
          <form className="grid gap-4" onSubmit={submit}>
            <div className="grid gap-4 md:grid-cols-2">
              <input className="field" placeholder="Product" value={form.product} onChange={(event) => setForm({ ...form, product: event.target.value })} />
              <input className="field" placeholder="Category" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <input className="field" min="0" placeholder="Price" step="0.01" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
              <input className="field" min="0" placeholder="Stock" type="number" value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} />
              <input className="field" min="0" placeholder="Sales" type="number" value={form.sales} onChange={(event) => setForm({ ...form, sales: event.target.value })} />
            </div>

            <input className="field" placeholder="Event" value={form.event} onChange={(event) => setForm({ ...form, event: event.target.value })} />

            {error ? <p className="text-sm text-rose-300">{error}</p> : null}

            <div className="flex gap-3">
              <button className="btn-primary" disabled={saving} type="submit">
                {saving ? 'Adding...' : 'Add'}
              </button>
              <button className="btn-secondary" type="button" onClick={() => setForm(emptyForm)}>
                Clear
              </button>
              <button className="btn-secondary" type="button" onClick={() => refresh().catch(() => undefined)}>
                Refresh
              </button>
            </div>
          </form>
        </SectionCard>

        <SectionCard title="Dataset Insights" subtitle={analysis?.explanation || 'AI-generated summary of dataset quality and commercial risk.'}>
          {analysis ? (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Rows</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{analysis.summary.totalRows}</p>
                </div>
                <div className="rounded-[1.5rem] border border-emerald-400/20 bg-emerald-400/10 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">Confirmed</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{analysis.summary.confirmedRows}</p>
                </div>
                <div className="rounded-[1.5rem] border border-sky-400/20 bg-sky-400/10 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-sky-100/70">Avg Price</p>
                  <p className="mt-3 text-2xl font-semibold text-white">{currency(analysis.summary.averagePrice)}</p>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/8 bg-slate-950/40 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Recommendations</p>
                <p className="mt-3 text-sm leading-6 text-slate-300">{analysis.recommendation}</p>
                <div className="mt-4 space-y-2 text-sm text-slate-400">
                  {analysis.insights.map((insight) => (
                    <p key={insight}>• {insight}</p>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <LoadingState label="No dataset insights available yet." />
          )}
        </SectionCard>
      </div>

      <SectionCard title="Dataset Rows" subtitle="Use confirm and delete actions to manage validated retail training data.">
        <div className="overflow-hidden rounded-[1.5rem] border border-white/8 bg-slate-950/50">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/6 text-sm">
              <thead className="bg-white/[0.04] text-left text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Product</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Category</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Price</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Stock</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Sales</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Status</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Created</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 text-slate-200">
                {rows.length === 0 ? (
                  <tr>
                    <td className="px-4 py-10 text-center text-slate-500" colSpan="8">
                      No dataset rows found.
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => (
                    <tr key={row._id} className="transition hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">{row.product}</td>
                      <td className="px-4 py-3.5">{row.category}</td>
                      <td className="px-4 py-3.5">{currency(row.price)}</td>
                      <td className="px-4 py-3.5">{row.stock}</td>
                      <td className="px-4 py-3.5">{row.sales}</td>
                      <td className="px-4 py-3.5">
                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${row.status === 'confirmed' ? 'bg-emerald-400/10 text-emerald-200' : 'bg-amber-400/10 text-amber-200'}`}>
                          {row.status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-400">{fullDate(row.createdAt)}</td>
                      <td className="px-4 py-3.5">
                        <div className="flex gap-2">
                          <button className="btn-secondary px-3 py-2" disabled={row.status === 'confirmed'} type="button" onClick={() => confirmRow(row._id)}>
                            Confirm
                          </button>
                          <button className="btn-secondary px-3 py-2" type="button" onClick={() => deleteRow(row._id)}>
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
