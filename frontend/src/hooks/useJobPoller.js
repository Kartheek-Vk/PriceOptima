import { useEffect } from 'react';
import { apiClient } from '../services/api.js';

export default function useJobPoller(jobId, onComplete) {
  useEffect(() => {
    if (!jobId) {
      return undefined;
    }

    let active = true;
    const timer = setInterval(async () => {
      try {
        const response = await apiClient.jobs.get(jobId);
        const job = response.data.data;

        if (!active) {
          return;
        }

        if (job.status === 'COMPLETED' || job.status === 'FAILED') {
          clearInterval(timer);
          onComplete?.(job);
        }
      } catch {
        clearInterval(timer);
      }
    }, 2500);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [jobId, onComplete]);
}
