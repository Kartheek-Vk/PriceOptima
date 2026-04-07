import { useState } from 'react';
import PredictionHistoryTable from '../components/PredictionHistoryTable.jsx';
import PricePanel from '../components/PricePanel.jsx';

export default function PricingPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <PricePanel onPredictionSaved={() => setRefreshKey((current) => current + 1)} />
      <PredictionHistoryTable
        key={refreshKey}
        subtitle="Stored pricing runs with recommendation, confidence, and explanatory context."
        title="Pricing History"
        type="PRICING"
      />
    </div>
  );
}
