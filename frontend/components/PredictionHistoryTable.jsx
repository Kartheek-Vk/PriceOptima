'use client';

import { useEffect, useState } from 'react';
import { getPredictions } from '../services/api';

const pageSize = 10;

const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const numberFormatter = new Intl.NumberFormat('en-US');

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric'
});

const Spinner = () => (
  <span className="inline-block h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white" />
);

const getErrorMessage = (error) => {
  return error?.response?.data?.message || 'Unable to load prediction history right now.';
};

const formatConfidence = (value) => {
  if (typeof value !== 'number' || Number.isNaN(value)) {
    return '--';
  }

  const normalizedValue = value <= 1 ? value * 100 : value;
  return `${Math.round(normalizedValue)}%`;
};

const formatResult = (row) => {
  if (row.type === 'price') {
    const value = row.result?.recommendedPrice;
    return typeof value === 'number' ? currencyFormatter.format(value) : '--';
  }

  const value = row.result?.predictedDemand;
  return typeof value === 'number' ? numberFormatter.format(value) : '--';
};

const getTypeBadgeClassName = (type) => {
  return type === 'price'
    ? 'border-violet-400/20 bg-violet-500/10 text-violet-200'
    : 'border-blue-400/20 bg-blue-500/10 text-blue-200';
};

export default function PredictionHistoryTable() {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    const loadPredictions = async () => {
      setLoading(true);
      setError('');

      try {
        const response = await getPredictions({
          page,
          limit: pageSize,
          type: filter === 'all' ? undefined : filter
        });

        if (ignore) {
          return;
        }

        setRows(Array.isArray(response.data) ? response.data : []);
        setTotal(typeof response.total === 'number' ? response.total : 0);
        setPages(typeof response.pages === 'number' && response.pages > 0 ? response.pages : 1);
      } catch (requestError) {
        if (ignore) {
          return;
        }

        setRows([]);
        setTotal(0);
        setPages(1);
        setError(getErrorMessage(requestError));
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadPredictions();

    return () => {
      ignore = true;
    };
  }, [page, filter]);

  const handleFilterChange = (event) => {
    setFilter(event.target.value);
    setPage(1);
  };

  return (
    <section className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#111827] p-6 shadow-md transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_60px_rgba(59,130,246,0.12)]">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

      <div className="relative space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-300">
              Prediction History
            </div>
            <h2 className="mt-3 text-2xl font-bold text-white">Recent AI decisions</h2>
            <p className="mt-2 text-sm text-slate-400">
              Monitor past demand forecasts and price recommendations across your retail catalog.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-sm font-medium text-slate-300" htmlFor="prediction-filter">
              Filter
            </label>
            <select
              id="prediction-filter"
              value={filter}
              onChange={handleFilterChange}
              className="rounded-xl border border-white/10 bg-slate-950/70 px-4 py-2.5 text-sm text-slate-100 outline-none transition duration-200 focus:border-blue-400/60"
            >
              <option value="all">All</option>
              <option value="demand">Demand</option>
              <option value="price">Price</option>
            </select>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {error}
          </div>
        ) : null}

        <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/40">
          {loading ? (
            <div className="flex min-h-[280px] items-center justify-center gap-3 px-6 py-16 text-sm text-slate-300">
              <Spinner />
              Loading predictions...
            </div>
          ) : rows.length === 0 ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-16 text-center">
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-[0.24em] text-slate-400">
                No Data
              </div>
              <h3 className="mt-4 text-lg font-semibold text-white">No predictions found</h3>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                Run a demand forecast or price recommendation to populate your AI prediction history.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-white/10 text-left">
                <thead className="bg-white/5 text-xs uppercase tracking-[0.2em] text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">Type</th>
                    <th className="px-6 py-4 font-medium">Product Name</th>
                    <th className="px-6 py-4 font-medium">Result</th>
                    <th className="px-6 py-4 font-medium">Confidence</th>
                    <th className="px-6 py-4 font-medium">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 bg-slate-950/20 text-sm text-slate-200">
                  {rows.map((row) => (
                    <tr key={row._id} className="transition duration-200 hover:bg-white/5">
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getTypeBadgeClassName(
                            row.type
                          )}`}
                        >
                          {row.type}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{row.productId?.name || 'Unknown product'}</div>
                        <div className="mt-1 text-xs text-slate-500">{row.productId?.category || 'Uncategorized'}</div>
                      </td>
                      <td className="px-6 py-4 font-semibold text-white">{formatResult(row)}</td>
                      <td className="px-6 py-4 text-slate-300">{formatConfidence(row.confidence)}</td>
                      <td className="px-6 py-4 text-slate-300">
                        {row.createdAt ? dateFormatter.format(new Date(row.createdAt)) : '--'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-slate-400">
            Showing page <span className="font-medium text-slate-200">{page}</span> of{' '}
            <span className="font-medium text-slate-200">{pages}</span>
            {total ? (
              <span>
                {' '}
                across <span className="font-medium text-slate-200">{total}</span> records
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setPage((current) => Math.max(current - 1, 1))}
              disabled={loading || page <= 1}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition duration-200 hover:scale-[1.02] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => setPage((current) => Math.min(current + 1, pages))}
              disabled={loading || page >= pages}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-slate-200 transition duration-200 hover:scale-[1.02] hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:scale-100"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
