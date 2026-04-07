import { useCallback, useEffect, useState } from 'react';
import { apiClient } from '../services/api.js';
import { currency, fullDate } from '../utils/formatters.js';
import LoadingState from './ui/LoadingState.jsx';
import SectionCard from './ui/SectionCard.jsx';

const formatConfidence = (value) => {
  if (typeof value !== 'number') {
    return '--';
  }

  const normalized = value <= 1 ? value * 100 : value;
  return `${Math.round(normalized)}%`;
};

const summarizeResult = (row) => {
  if (row.type === 'PRICING') {
    return currency(row.output?.recommendedPrice || 0);
  }

  return `${row.output?.predictedDemand || 0} units`;
};

export default function PredictionHistoryTable({ type, title, subtitle }) {
  const [rows, setRows] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 8, total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRows = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await apiClient.ai.predictions({ page: meta.page, limit: meta.limit, sort: '-createdAt', type });
      setRows(response.data.data);
      setMeta((current) => ({ ...current, ...(response.data.meta || {}) }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to load prediction history.');
    } finally {
      setLoading(false);
    }
  }, [meta.limit, meta.page, type]);

  useEffect(() => {
    loadRows().catch(() => undefined);
  }, [loadRows]);

  const totalPages = Math.max(1, Math.ceil((meta.total || 0) / (meta.limit || 1)));

  return (
    <SectionCard title={title} subtitle={subtitle}>
      {error ? <p className="mb-4 text-sm text-rose-300">{error}</p> : null}

      {loading ? (
        <LoadingState label="Loading prediction history..." />
      ) : rows.length === 0 ? (
        <LoadingState label="No saved AI decisions yet. Run a model to populate this history." />
      ) : (
        <div className="overflow-hidden rounded-[1.5rem] border border-white/8 bg-slate-950/50">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-white/6 text-sm">
              <thead className="bg-white/[0.04] text-left text-slate-400">
                <tr>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Scenario</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Result</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Confidence</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Reasoning</th>
                  <th className="px-4 py-3.5 font-medium uppercase tracking-[0.18em] text-[11px]">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 text-slate-200">
                {rows.map((row) => (
                  <tr key={row._id} className="transition hover:bg-white/[0.03]">
                    <td className="px-4 py-3.5 align-top">
                      <p className="font-medium text-white">{row.productId?.name || row.input?.product || 'Custom scenario'}</p>
                      <p className="mt-1 text-xs text-slate-500">{row.productId?.category || row.input?.category || row.type}</p>
                    </td>
                    <td className="px-4 py-3.5 align-top font-medium text-white">{summarizeResult(row)}</td>
                    <td className="px-4 py-3.5 align-top text-slate-300">{formatConfidence(row.confidence)}</td>
                    <td className="px-4 py-3.5 align-top text-slate-400">{row.reasoning || '--'}</td>
                    <td className="px-4 py-3.5 align-top text-slate-400">{fullDate(row.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between gap-3 text-sm text-slate-400">
        <p>
          Page {meta.page} of {totalPages}
        </p>
        <div className="flex gap-3">
          <button className="btn-secondary px-3 py-2" disabled={meta.page <= 1 || loading} type="button" onClick={() => setMeta((current) => ({ ...current, page: current.page - 1 }))}>
            Prev
          </button>
          <button className="btn-secondary px-3 py-2" disabled={meta.page >= totalPages || loading} type="button" onClick={() => setMeta((current) => ({ ...current, page: current.page + 1 }))}>
            Next
          </button>
        </div>
      </div>
    </SectionCard>
  );
}
