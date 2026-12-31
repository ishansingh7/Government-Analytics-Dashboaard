import { useState } from 'react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import api from '../utils/api';

export default function ComplaintAnalysis({ id, onOpen }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function analyze() {
    setBusy(true);
    setError(false);
    try {
      const { data } = await api.post('/complaints/' + id + '/analysis');
      setResult(data);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  const open = result?.matches.filter(c => c.status !== 'Resolved').length;
  return <section className="my-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4 text-sm" aria-label="Ministry analysis">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h4 className="flex items-center gap-2 font-bold"><Sparkles size={16}/>Ministry analysis</h4>
      <button type="button" disabled={busy} onClick={analyze}
        className="rounded-lg bg-blue-700 px-3 py-2 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
        {busy ? 'Analyzing…' : result ? 'Refresh analysis' : 'Analyze complaint'}
      </button>
    </div>
    <div aria-live="polite" className="mt-2 space-y-2">
      {error && <p role="alert">Could not refresh the analysis. Please try again.</p>}
      {!result ? <p>Check impact and find similar reports in this ministry. Your case stays unchanged.</p> : <>
        <div className="text-xs text-slate-600">{result.engine === 'gemini' ? 'Gemini analysis' : 'Local text matching · Gemini inactive or unavailable'} · Compared {result.compared} recent reports</div>
        <p><b>Suggested priority · {result.prediction.priority}</b> {result.analysis}</p>
        {result.prediction.review && <p className="font-semibold">Verify urgency before acting.</p>}
        {result.routing && <p><b>Suggested ministry</b> · {result.routing.name} — {result.routing.reason}</p>}
        <p><b>Next step</b> · {result.action}</p>
        <div className="border-t border-blue-200 pt-3 font-bold">
          {result.matches.length} similar · {open} open · {result.matches.length - open} resolved
        </div>
        <div className="max-h-60 overflow-y-auto">
          {result.matches.map(c => <button type="button" key={c._id} onClick={() => onOpen(c._id)}
            className="flex w-full items-center justify-between gap-2 rounded-lg p-2 text-left hover:bg-white">
            <span><strong className="block text-blue-800">{c.title}</strong>
              <small>{c.status} · {new Date(c.createdAt).toLocaleDateString('en-IN')}</small></span>
            <ArrowUpRight size={16} className="shrink-0"/>
          </button>)}
        </div>
      </>}
    </div>
  </section>;
}
