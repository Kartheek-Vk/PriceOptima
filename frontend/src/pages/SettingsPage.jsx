import { useEffect, useState } from 'react';
import SectionCard from '../components/ui/SectionCard.jsx';
import { apiClient } from '../services/api.js';

export default function SettingsPage() {
  const [form, setForm] = useState({
    lowStockThreshold: 12,
    expiryWarningDays: 7,
    demandSpikeMultiplier: 1.3,
    maxDiscount: 0.3,
    minMargin: 0.12,
    analyticsWindowDays: 30
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiClient.settings.get().then((response) => setForm(response.data.data));
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value)]));
    const response = await apiClient.settings.update(payload);
    setForm(response.data.data);
    setMessage('Settings updated successfully.');
  };

  return (
    <SectionCard title="Workspace Settings" subtitle="Tenant-level thresholds used by analytics, pricing, and alerts.">
      <form className="grid gap-4 md:grid-cols-2" onSubmit={submit}>
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="grid gap-2 text-sm text-slate-300">
            <span>{key}</span>
            <input className="field" type="number" step="0.01" value={value} onChange={(event) => setForm({ ...form, [key]: event.target.value })} />
          </label>
        ))}
        <div className="md:col-span-2 flex items-center gap-3">
          <button className="btn-primary" type="submit">
            Save Settings
          </button>
          {message ? <p className="text-sm text-emerald-300">{message}</p> : null}
        </div>
      </form>
    </SectionCard>
  );
}
