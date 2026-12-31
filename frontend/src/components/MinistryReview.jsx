import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import api from '../utils/api';

const rupees = value => '₹' + value.toLocaleString('en-IN');

export default function MinistryReview({ ministryId, projects }) {
  const [projectId, setProjectId] = useState('');
  const [report, setReport] = useState(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function run() {
    setBusy(true);
    setFailed(false);
    setReport(null);
    try {
      const { data } = await api.post('/ministries/' + ministryId + '/analysis', projectId ? { projectId } : {});
      setReport(data);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  const m = report?.metrics;
  const ai = report?.insights;
  const focus = report?.focus;
  return <section className="panel mb-5 p-5 text-sm" aria-label="Ministry and project review">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="flex items-center gap-2 text-lg font-bold"><Sparkles size={18} className="text-blue-700"/>Ministry and project review</h2>
        <p className="mt-1 text-slate-600">Review recurring issues, spending and project risks with Gemini.</p>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <select aria-label="Project to analyze" className="max-w-full rounded-lg border border-slate-300 bg-white p-2" disabled={busy}
          value={projectId} onChange={e => { setProjectId(e.target.value); setReport(null); setFailed(false); }}>
          <option value="">All projects</option>
          {projects.map(p => <option key={p._id} value={p._id}>{p.title}</option>)}
        </select>
        <button type="button" disabled={busy} onClick={run} className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
          {busy ? 'Analyzing…' : projectId ? 'Analyze project' : 'Analyze ministry'}
        </button>
        {report && <button type="button" className="p-2 text-blue-700" onClick={() => setReport(null)}>Close</button>}
      </div>
    </div>
    <div aria-live="polite">
      {failed && <p role="alert" className="mt-3 text-red-700">Unable to load this review. Refresh the dashboard and try again.</p>}
      {m && <>
        <div className="my-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            ['Open complaints', m.open + ' of ' + m.total, m.urgent + ' high or critical · ' + m.overdue + ' past target'],
            ['Projects completed', m.completed + ' of ' + m.projects, m.onHold + ' on hold · ' + m.overBudget + ' over budget'],
            ['Project spending', rupees(m.projectSpend), 'Allocated ' + rupees(m.projectBudget)],
            ['Ministry spending', rupees(m.ministrySpend), 'Allocated ' + rupees(m.ministryBudget)],
          ].map(([label, value, note]) => <div className="rounded-xl bg-slate-50 p-3 text-slate-600" key={label}>
            {label}<strong className="block break-words text-xl text-slate-900">{value}</strong><span>{note}</span>
          </div>)}
        </div>
        {focus && <p className="mb-3 rounded-lg bg-blue-50 p-3"><b>{focus.title}</b> · {focus.status} · {focus.progressPercent}% complete · {rupees(focus.spent)} spent of {rupees(focus.budget)} allocated</p>}
        {ai ? <>
          <div className="grid gap-4 lg:grid-cols-3">
            {[['Complaint patterns', ai.workload], ['Project delivery', ai.delivery], ['Suggested actions', ai.actions]].map(([label, text]) =>
              <div key={label}><h3 className="mb-1 font-bold text-blue-900">{label}</h3><p className="whitespace-pre-line leading-6">{text}</p></div>)}
          </div>
          <p className="mt-3 text-xs text-slate-600">Gemini reviewed the totals, {report.sampledComplaints} open reports and {report.sampledProjects} project records. Verify suggestions before acting.</p>
        </> : <p className="text-slate-600">{m.total || m.projects ? 'Gemini is unavailable. Showing recorded figures only.' : 'No complaints or projects to review yet.'}</p>}
      </>}
    </div>
  </section>;
}
