import { useState, useEffect } from 'react';
import api from './api';

export default function useRecords(path) {
  const [records, setRecords] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const refresh = () => setAttempt(n => n + 1);
    window.addEventListener('focus', refresh);
    const controller = new AbortController();
    api.get(path, { signal: controller.signal })
      .then(({data}) => { setRecords(data); setFailed(false); })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => {
      window.removeEventListener('focus', refresh);
      controller.abort();
    };
  }, [path, attempt]);
  function retry() {
    setFailed(false);
    setRecords(null);
    setAttempt(n => n + 1);
  }
  return { records, failed, retry };
}