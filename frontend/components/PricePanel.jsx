'use client';

import { useState } from 'react';
import { recommendPrice } from '../services/api';

const initialForm = {
  productId: '',
  stock: '',
  price: '',
  event: ''
};

const fieldClassName =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-100 outline-none transition duration-200 placeholder:text-slate-500 focus:border-blue-400/60 focus:bg-slate-950/80';

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const Spinner = () => (
  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/25 border-t-white" />
);

const getErrorMessage = (error) => {
  return error?.response?.data?.message || 'Unable to generate a price recommendation right now.';
};

export default function PricePanel() {
  const [form, setForm] = useState(initialForm);
  const [recommendedPrice, setRecommendedPrice] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await recommendPrice({
        productId: form.productId.trim(),
        stock: Number(form.stock),
        price: Number(form.price),
        event: form.event.trim()
      });

      setRecommendedPrice(response.recommendedPrice);
    } catch (submitError) {
      setRecommendedPrice(null);
      setError(getErrorMessage(submitError));
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-6 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(139,92,246,0.18)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/70 to-transparent" />
      <div className="absolute -left-16 top-10 h-40 w-40 rounded-full bg-gradient-to-br from-violet-500/20 to-blue-500/10 blur-3xl transition duration-300 group-hover:scale-110" />

      <div className="relative space-y-6">
        <div className="space-y-2">
          <div className="inline-flex rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-violet-200">
            Price Recommendation
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">AI price optimizer</h2>
            <p className="mt-2 text-sm text-slate-400">
              Evaluate demand context and stock position to recommend a stronger selling price.
            </p>
          </div>
        </div>

        <form className="grid gap-4 lg:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-300" htmlFor="price-product-id">
              Product ID
            </label>
            <input
              required
              id="price-product-id"
              name="productId"
              value={form.productId}
              onChange={handleChange}
              placeholder="prod_12345"
              className={fieldClassName}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300" htmlFor="price-stock">
              Stock
            </label>
            <input
              required
              id="price-stock"
              name="stock"
              type="number"
              min="0"
              value={form.stock}
              onChange={handleChange}
              placeholder="240"
              className={fieldClassName}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300" htmlFor="price-current-price">
              Current Price
            </label>
            <input
              required
              id="price-current-price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              placeholder="49.99"
              className={fieldClassName}
            />
          </div>

          <div className="space-y-2 lg:col-span-2">
            <label className="text-sm font-medium text-slate-300" htmlFor="price-event">
              Event
            </label>
            <input
              id="price-event"
              name="event"
              value={form.event}
              onChange={handleChange}
              placeholder="Holiday campaign"
              className={fieldClassName}
            />
          </div>

          {error ? (
            <div className="lg:col-span-2 rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <div className="flex items-center gap-4 lg:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-w-[180px] items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-blue-500 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-violet-950/30 transition duration-200 hover:scale-[1.02] hover:shadow-[0_18px_40px_rgba(139,92,246,0.35)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
            >
              {loading ? <Spinner /> : null}
              {loading ? 'Optimizing...' : 'Recommend price'}
            </button>

            <div className="flex-1 rounded-xl border border-white/10 bg-slate-950/40 px-4 py-3">
              <div className="text-xs uppercase tracking-[0.24em] text-slate-500">Recommended Price</div>
              <div className="mt-2 text-3xl font-bold text-white">
                {recommendedPrice === null ? '--' : currencyFormatter.format(recommendedPrice)}
              </div>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
