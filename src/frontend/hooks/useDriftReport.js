import { useEffect, useState, useCallback } from 'react';
import { invoke } from '@forge/bridge';

export function useDriftReport() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadReport = useCallback(async (refresh = false) => {
    setLoading(true);
    setError(null);
    try {
      const data = await invoke('getDriftReport', { refresh });
      setReport(data);
    } catch (err) {
      setError(err.message || 'Failed to load drift report');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReport(false);
  }, [loadReport]);

  return { report, loading, error, refresh: () => loadReport(true) };
}
