import { useEffect, useMemo, useState } from 'react';
import SectionCard from '../components/ui/SectionCard.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import KpiCard from '../components/ui/KpiCard.jsx';
import { apiClient } from '../services/api.js';

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [result, setResult] = useState(null);
  const [category, setCategory] = useState('');

  useEffect(() => {
    apiClient.products.list({ page: 1, limit: 50, sort: 'category' }).then((response) => setProducts(response.data.data));
  }, []);

  const categories = useMemo(() => [...new Set(products.map((product) => product.category))], [products]);

  const runAnalysis = async () => {
    const response = await apiClient.inventory.analyze({ category: category || null, includeExpiry: true });
    setResult(response.data.data);
  };

  useEffect(() => {
    runAnalysis().catch(() => undefined);
  }, []);

  return (
    <div className="space-y-6">
      <SectionCard title="Inventory Analysis" subtitle="AI-assisted stock health, expiry risk, and reorder guidance.">
        <div className="flex flex-wrap gap-3">
          <select className="field max-w-xs" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <button className="btn-primary" type="button" onClick={runAnalysis}>
            Analyze Inventory
          </button>
        </div>
      </SectionCard>

      {result ? (
        <>
          <div className="grid gap-4 md:grid-cols-3">
            <KpiCard title="Products Reviewed" value={result.totalProducts} tone="sky" />
            <KpiCard title="Health Score" value={result.healthScore} tone="emerald" />
            <KpiCard title="Reorder Signals" value={result.reorderSuggestions.length} tone="amber" />
          </div>
          <div className="grid gap-6 xl:grid-cols-2">
            <SectionCard title="Expiry Risks">
              <DataTable
                columns={[
                  { key: 'name', label: 'Product' },
                  { key: 'daysToExpiry', label: 'Days Left' },
                  { key: 'stock', label: 'Stock' },
                  { key: 'action', label: 'Action' }
                ]}
                rows={result.expiryRisks}
              />
            </SectionCard>
            <SectionCard title="Reorder Suggestions">
              <DataTable
                columns={[
                  { key: 'name', label: 'Product' },
                  { key: 'currentStock', label: 'Current Stock' },
                  { key: 'suggestedOrder', label: 'Suggested Order' }
                ]}
                rows={result.reorderSuggestions}
              />
            </SectionCard>
          </div>
        </>
      ) : null}
    </div>
  );
}
