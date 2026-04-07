import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiClient } from '../services/api.js';
import { currency } from '../utils/formatters.js';
import LoadingState from './ui/LoadingState.jsx';
import SectionCard from './ui/SectionCard.jsx';

const defaultForm = {
  productId: '',
  objective: 'maximize_profit',
  minMargin: 0.12,
  maxDiscount: 0.25
};

export default function PricePanel({ onPredictionSaved }) {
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
      const response = await apiClient.ai.recommendPrice({
        productId: form.productId,
        objective: form.objective,
        minMargin: Number(form.minMargin),
        maxDiscount: Number(form.maxDiscount)
      });

      setResult(response.data.data);
      await onPredictionSaved?.();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to run price recommendation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading pricing workspace..." />;
  }

  return (
    <div className="grid gap-6 2xl:grid-cols-[0.9fr_1.1fr]">
      <SectionCard title="Price Panel" subtitle="Generate AI-backed pricing moves with explicit margin guardrails.">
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
              <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Objective</span>
              <select className="field" value={form.objective} onChange={(event) => setForm({ ...form, objective: event.target.value })}>
                <option value="maximize_profit">Maximize Profit</option>
                <option value="maximize_revenue">Maximize Revenue</option>
                <option value="clear_inventory">Clear Inventory</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Min Margin</span>
              <input className="field" max="1" min="0" step="0.01" type="number" value={form.minMargin} onChange={(event) => setForm({ ...form, minMargin: event.target.value })} />
            </label>
            <label className="grid gap-2">
              <span className="text-xs uppercase tracking-[0.24em] text-slate-500">Max Discount</span>
              <input className="field" max="1" min="0" step="0.01" type="number" value={form.maxDiscount} onChange={(event) => setForm({ ...form, maxDiscount: event.target.value })} />
            </label>
          </div>

          {selectedProduct ? (
            <div className="grid gap-3 rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4 md:grid-cols-3">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Current Price</p>
                <p className="mt-2 text-sm text-white">{currency(selectedProduct.sellingPrice)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Cost</p>
                <p className="mt-2 text-sm text-white">{currency(selectedProduct.costPrice)}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Stock</p>
                <p className="mt-2 text-sm text-white">{selectedProduct.stock} units</p>
              </div>
            </div>
          ) : null}

          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <button className="btn-primary w-full sm:w-fit" disabled={submitting || !form.productId} type="submit">
            {submitting ? 'Optimizing...' : 'Recommend Price'}
          </button>
        </form>
      </SectionCard>

      <SectionCard title="Recommendation Output" subtitle={result?.explanation || 'See the current price, recommendation, demand shift, and projected profit.'}>
        {result ? (
          <div className="space-y-5">
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[1.5rem] border border-white/8 bg-white/[0.03] p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Current Price</p>
                <p className="mt-3 text-2xl font-semibold text-white">{currency(result.currentPrice)}</p>
              </div>
              <div className="rounded-[1.5rem] border border-sky-400/20 bg-sky-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-sky-100/70">Recommended</p>
                <p className="mt-3 text-2xl font-semibold text-white">{currency(result.recommendedPrice)}</p>
              </div>
              <div className="rounded-[1.5rem] border border-violet-400/20 bg-violet-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-violet-100/70">Demand Shift</p>
                <p className="mt-3 text-2xl font-semibold text-white">{result.expectedDemandChange}</p>
              </div>
              <div className="rounded-[1.5rem] border border-emerald-400/20 bg-emerald-400/10 p-4">
                <p className="text-xs uppercase tracking-[0.24em] text-emerald-100/70">Projected Profit</p>
                <p className="mt-3 text-2xl font-semibold text-white">{currency(result.projectedProfit)}</p>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-white/8 bg-slate-950/40 p-4">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Reasoning</p>
              <p className="mt-3 text-sm leading-6 text-slate-300">{result.reasoning}</p>
            </div>
          </div>
        ) : (
          <LoadingState label="Run the pricing model to populate the recommendation panel." />
        )}
      </SectionCard>
    </div>
  );
}
