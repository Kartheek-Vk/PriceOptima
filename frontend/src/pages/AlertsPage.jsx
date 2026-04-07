import { useCallback, useEffect, useState } from 'react';
import Badge from '../components/ui/Badge.jsx';
import DataTable from '../components/ui/DataTable.jsx';
import SectionCard from '../components/ui/SectionCard.jsx';
import useJobPoller from '../hooks/useJobPoller.js';
import { apiClient } from '../services/api.js';

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [severity, setSeverity] = useState('');
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState('');

  const loadAlerts = useCallback(async () => {
    const response = await apiClient.alerts.list({ page: 1, limit: 30, sort: '-createdAt', severity: severity || undefined });
    setAlerts(response.data.data);
  }, [severity]);

  useEffect(() => {
    loadAlerts().catch(() => undefined);
  }, [loadAlerts]);

  useJobPoller(jobId, (job) => {
    setJobStatus(job.status);
    loadAlerts().catch(() => undefined);
  });

  const scanAlerts = async () => {
    const response = await apiClient.alerts.scan();
    setJobId(response.data.data.jobId);
    setJobStatus(response.data.data.status);
  };

  const markRead = async (id) => {
    await apiClient.alerts.markRead(id);
    await loadAlerts();
  };

  return (
    <SectionCard
      title="Alerts Engine"
      subtitle="Severity-aware alerts with deduplication, escalation, and scheduled scans."
      action={
        <div className="flex gap-3">
          <select className="field max-w-[160px]" value={severity} onChange={(event) => setSeverity(event.target.value)}>
            <option value="">All severities</option>
            <option value="HIGH">HIGH</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="LOW">LOW</option>
          </select>
          <button className="btn-primary" type="button" onClick={scanAlerts}>
            Run Alert Scan
          </button>
        </div>
      }
    >
      {jobStatus ? <p className="mb-4 text-sm text-sky-300">Latest alert scan job status: {jobStatus}</p> : null}
      <DataTable
        columns={[
          { key: 'severity', label: 'Severity', render: (row) => <Badge tone={row.severity === 'HIGH' ? 'red' : row.severity === 'MEDIUM' ? 'amber' : 'sky'}>{row.severity}</Badge> },
          { key: 'type', label: 'Type' },
          { key: 'message', label: 'Message' },
          { key: 'isRead', label: 'Status', render: (row) => (row.isRead ? 'Read' : 'Unread') },
          {
            key: 'actions',
            label: 'Actions',
            render: (row) => (
              <button className="btn-secondary px-3 py-1" type="button" onClick={() => markRead(row._id)}>
                Mark Read
              </button>
            )
          }
        ]}
        rows={alerts}
      />
    </SectionCard>
  );
}
