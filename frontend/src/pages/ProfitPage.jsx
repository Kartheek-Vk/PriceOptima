import { useCallback, useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import SectionCard from '../components/ui/SectionCard.jsx';
import { apiClient } from '../services/api.js';
import { currency } from '../utils/formatters.js';

export default function ProfitPage() {
  const [products, setProducts] = useState([]);
  const [result, setResult] = useState(null);
  const [form, setForm] = useState({ productId: '', candidatePrices: '' });

  const loadProducts = useCallback(async () => {
    const response = await apiClient.products.list({ page: 1, limit: 50, sort: 'name' });
    const rows = response.data.data;
    setProducts(rows);
    if (!form.productId && rows[0]) {
      setForm((current) => ({ ...current, productId: rows[0]._id }));
    }
  }, [form.productId]);

  useEffect(() => {
    loadProducts().catch(() => undefined);
  }, [loadProducts]);

  const submit = async (event) => {
    event.preventDefault();
    const candidatePrices = form.candidatePrices
      .split(',')
      .map((item) => Number(item.trim()))
      .filter((value) => Number.isFinite(value) && value > 0);
    const response = await apiClient.profit.optimize({ productId: form.productId, candidatePrices });
    setResult(response.data.data);
  };

  return (
    <div className="space-y-6">
      <SectionCard title="Profit Scenarios" subtitle="Compare projected margin outcomes across candidate prices.">
        <form className="grid gap-3 md:grid-cols-[0.8fr_1.2fr_auto]" onSubmit={submit}>
          <select className="field" value={form.productId} onChange={(event) => setForm({ ...form, productId: event.target.value })}>
            {products.map((product) => (
              <option key={product._id} value={product._id}>
                {product.name}
              </option>
            ))}
          </select>
          <input className="field" placeholder="Candidate prices e.g. 9.99, 10.49, 10.99" value={form.candidatePrices} onChange={(event) => setForm({ ...form, candidatePrices: event.target.value })} />
          <button className="btn-primary" type="submit">
            Run Scenarios
          </button>
        </form>
      </SectionCard>

      {result ? (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
          <SectionCard title="Best Scenario" subtitle={result.reasoning}>
            <p className="text-sm text-slate-400">Recommended price</p>
            <p className="mt-2 text-4xl font-semibold text-emerald-300">{currency(result.bestScenario.price)}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm text-slate-400">Projected Revenue</p>
                <p className="mt-1 text-2xl font-semibold text-white">{currency(result.bestScenario.projectedRevenue)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-400">Projected Profit</p>
                <p className="mt-1 text-2xl font-semibold text-white">{currency(result.bestScenario.projectedProfit)}</p>
              </div>
            </div>
          </SectionCard>
          <SectionCard title="Scenario Comparison">
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={result.scenarios}>
                  <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" />
                  <XAxis dataKey="price" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip />
                  <Bar dataKey="projectedProfit" fill="#10b981" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </SectionCard>
        </div>
      ) : null}
    </div>
  );
}
