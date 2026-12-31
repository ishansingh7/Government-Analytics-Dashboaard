import { useState } from 'react';
import { CalendarClock, Flag, Sparkles } from 'lucide-react';
import api from '../utils/api';

const colors = {
  Critical: 'bg-red-100 text-red-800',
  High: 'bg-orange-100 text-orange-800',
  Medium: 'bg-amber-100 text-amber-900',
  Low: 'bg-teal-100 text-teal-800',
};
const date = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
});

export function PriorityPreview({ title, description }) {
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const current = result?.title === title && result.description === description ? result : null;

  async function preview() {
    setBusy(true);
    try {
      const { data } = await api.post('/complaints/preview', { title, description });
      setResult({ title, description, ...data });
    } catch {
      setResult({ title, description, failed: true });
    } finally {
      setBusy(false);
    }
  }

  return <section className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 text-sm space-y-2">
    <div className="flex flex-wrap items-center gap-2 justify-between">
      <h3 className="flex items-center gap-2 font-bold"><Sparkles size={17} className="text-primary"/>Priority estimate</h3>
      {!current?.priority && <button type="button" className="control" disabled={busy || !title.trim() || !description.trim()} onClick={preview}>
        {busy ? 'Analyzing…' : 'Check priority'}
      </button>}
    </div>
    <div aria-live="polite">
      {current?.failed ? 'Preview unavailable. You can still file your complaint.' :
        current ? <>
          <strong>{current.priority} priority · {current.days} {current.days === 1 ? 'day' : 'days'} from filing</strong>
          <p>{current.source === 'openai' ? 'OpenAI' : 'Local estimate'} · {current.reason}</p>
        </> : 'Checking priority or submitting may send your title and description to OpenAI. Leave out personal information.'}
    </div>
    <p className="text-xs text-slate-600">Ministry staff can revise the priority and estimated date. For immediate danger, contact local emergency services directly.</p>
  </section>;
}

export default function ComplaintPriority({ complaint, staff = false }) {
  const { priority, prediction, resolutionTarget, targetConfirmedAt, status, resolvedAt } = complaint;
  const resolved = status === 'Resolved';
  const target = resolutionTarget && new Date(resolutionTarget);
  const overdue = !resolved && target && target < new Date();
  const label = resolved ? 'Resolved' : targetConfirmedAt ? 'Ministry-confirmed target' : 'Estimated resolution';
  const when = resolved ? resolvedAt : target;
  return <div className="my-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
    <div className="flex flex-wrap items-center gap-3">
      <span className={'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ' + colors[priority]}>
        <Flag size={13}/>{priority} priority
      </span>
      {when && <strong className="flex items-center gap-2"><CalendarClock size={16}/>{label} · {date.format(new Date(when))}</strong>}
    </div>
    {overdue && <div className="mt-2 font-bold text-red-700">Target passed · {staff ? 'Post a progress update or confirm a new date.' : 'Your complaint is still open.'}</div>}
    {!resolved && !target && <div className="mt-2 text-slate-600">Awaiting a ministry target date.</div>}
    {prediction && (staff || priority === prediction.priority) &&
      <div className="mt-2 text-slate-700"><b>{prediction.source === 'openai' ? 'OpenAI' : 'Local'} suggestion · {prediction.priority}</b> — {prediction.reason}</div>}
    {staff && !resolved && prediction?.review && <div className="mt-1 font-bold text-orange-800">Review urgency before taking action.</div>}
    {!staff && !resolved && target && !targetConfirmedAt && !overdue &&
      <div className="mt-1 text-slate-600">The ministry may revise this estimate after review. Track updates here.</div>}
    {!staff && !resolved && priority === 'Critical' &&
      <div className="mt-2 text-red-800">For immediate danger, contact local emergency services directly.</div>}
  </div>;
}
