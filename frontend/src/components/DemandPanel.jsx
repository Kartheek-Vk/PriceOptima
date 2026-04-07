import { useCallback, useEffect, useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { apiClient } from '../services/api.js';
import { shortDate } from '../utils/formatters.js';
import LoadingState from './ui/LoadingState.jsx';
import SectionCard from './ui/SectionCard.jsx';

const defaultForm = {
  productId: '',
  horizon: 7,
  includeEvents: true,
  region: 'north'
};

export default function DemandPanel({ onPredictionSaved }) {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(defaultForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadProducts = useCallback(async () => {
    setLoading(true);

    try {
      const response = await apiClient.products.list({ page: 1, limit: 50, sort: 'name' });
      const rows = response.data.data;
      setProducts(rows);
      setForm((current) => ({ ...current, productId: current.productId || rows[0]?._id || '' }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts().catch(() => undefined);
  }, [loadProducts]);

  const selectedProduct = useMemo(() => products.find((product) => product._id === form.productId) || null, [form.productId, products]);

  const submit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const response = await apiClient.ai.predictDemand({
        productId: form.productId,
        horizon: Number(form.horizon),
        includeEvents: form.includeEvents,
        region: form.region
      });

      setResult(response.data.data);
      await onPredictionSaved?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to run demand prediction.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading demand workspace..." />;
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
      <SectionCard title="Demand Panel" subtitle="Run event-aware forecasts from live catalog data.">
        <form className="grid gap-4" onSubmit={submit}>
          <label className="grid gap-2">
            <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Product</span>
            <select className="field" value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
              {products.map((product) => (
                <option key={product._id} value={product._id}>
                  {product.name}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Horizon</span>
              <input className="field" max="60" min="1" type="number" value={form.horizon} onChange={(event) => setForm({ ...form, horizon: event.target.value })} />
            </label>
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Region</span>
              <input className="field" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} />
            </label>
            <label className="flex items-center gap-3 rounded-[1.5rem] border border-white/8 bg-white/[0.03] px-4 py-3 text-sm text-slate-300">
              <input checked={form.includeEvents} type="checkbox" onChange={(event) => setForm({ ...form, includeEvents: event.target.checked })} />
              Include events
            </label>
          </div>

          {selectedProduct ? (
            <div className="grid gap-3 rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Category</p>
                <p className="mt-2 text-sm text-white">{selectedProduct.category}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Stock</p>
                <p className="mt-2 text-sm text-white">{selectedProduct.stock} units</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Price</p>
                <p className="mt-2 text-sm text-white">${selectedProduct.sellingPrice}</p>
              </div>
            </div>
          ) : null}

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <button className="btn-primary w-full sm:w-fit" disabled={submitting || !form.productId} type="submit">
            {submitting ? 'Forecasting...' : 'Predict Demand'}
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Forecast Output" subtitle={result?.explanation || 'Demand confidence, total forecast, and the projected daily curve.'}>
        {result ? (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-[1.5rem] border border-sky-400/20 bg-sky-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-sky-100/70">Projected Units</p>
                <p className="mt-3 text-3xl font-semibold text-white">{result.predictedDemand}</p>
              </div>
              <div className="rounded-[1.5rem] border border-violet-400/20 bg-violet-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-violet-100/70">Avg Confidence</p>
                <p className="mt-3 text-3xl font-semibold text-white">{Math.round((result.averageConfidence || 0) * 100)}%</p>
              </div>
              <div className="rounded-[1.5rem] border border-emerald-400/20 bg-emerald-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">Model</p>
                <p className="mt-3 text-sm font-semibold text-white">{result.modelVersion}</p>
              </div>
            </div>

            <div className="h-72 rounded-[1.5rem] border border-white/8 bg-slate-950/40 p-3">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.predictions}>
                  <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                  <XAxis dataKey="date" tickFormatter={shortDate} stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Line dataKey="predictedDemand" dot={false} stroke="#38bdf8" strokeWidth={3} type="monotone" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <LoadingState label="Run a forecast to populate the demand output panel." />
        )}
      </SectionCard>
    </div>
  );
}
