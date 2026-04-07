import { useState } from 'react';
import DemandPanel from '../components/DemandPanel.jsx';
import PredictionHistoryTable from '../components/PredictionHistoryTable.jsx';

export default function DemandPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="space-y-6">
      <DemandPanel onPredictionSaved={() => setRefreshKey((current) => current + 1)} />
      <PredictionHistoryTable
        key={refreshKey}
        subtitle="Stored demand runs with explanation, confidence, and scenario context."
        title="Demand History"
        type="DEMAND"
      />
    </div>
  );
}
