import { useRef, useState } from 'react';
import { format, formatDistanceStrict } from 'date-fns';
import {
  CalendarDays, Check, ChevronRight, CircleCheck, ClipboardList, Clock3,
  Download, FileText, Flag, Inbox, MapPin, Paperclip, RefreshCw, Save,
  Search, Tag, UserRound, X
} from 'lucide-react';
import api from '../utils/api';
import PhotoButton from './PhotoButton';
import ComplaintPriority from './ComplaintPriority';
import ComplaintAnalysis from './ComplaintAnalysis';
import './ComplaintDesk.css';

const statuses = ['Pending', 'In Progress', 'Resolved'];
const priorities = ['Low', 'Medium', 'High', 'Critical'];
const date = value => format(new Date(value), 'dd MMM yyyy');
const initial = c => ({
  status: c.status,
  priority: c.priority || 'Medium',
  confirmTarget: '',
  resolutionRemarks: c.resolutionRemarks || '',
  completionPercentage: c.completionPercentage ?? 0,
  pendingWork: c.pendingWork || ''
});

function Status({ value }) {
  return <span className="case-status" data-status={value}><i/>{value}</span>;
}

function Attachments({ urls }) {
  if (!urls?.length) return null;
  return <div className="case-files">
    {urls.map((url, index) => <PhotoButton key={url} fileKey={url}>
      <Paperclip size={14}/>Attachment {index + 1}
    </PhotoButton>)}
  </div>;
}

export default function ComplaintDesk({ complaints, failed, refresh, onSaved, exportCSV, exportPDF }) {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [selected, setSelected] = useState('');
  const [drafts, setDrafts] = useState({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null);
  const editor = useRef(null);

  const filtered = complaints.filter(c => (!status || c.status === status) &&
    (!priority || (c.priority || 'Medium') === priority) &&
    [c.title, c._id, c.userId?.name, c.location, c.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const active = filtered.find(c => c._id === selected) || filtered[0];
  const draft = active && (drafts[active._id] || initial(active));
  const dirty = active && !!drafts[active._id];

  function change(patch) {
    setNotice(null);
    const next = {...draft, ...patch};
    const previous = initial(active);
    const changed = Object.keys(next).some(k => next[k] !== previous[k]);
    setDrafts(old => ({ ...old, [active._id]: changed ? next : undefined }));
  }

  async function save(e) {
    e.preventDefault();
    if (!dirty || busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const changes = { ...draft, resolutionRemarks: draft.resolutionRemarks.trim() };
      if (!changes.confirmTarget || changes.status === 'Resolved') delete changes.confirmTarget;
      if (changes.status === 'Resolved') {
        changes.completionPercentage = 100;
        changes.pendingWork = '';
      }
      const { data } = await api.put('/complaints/' + active._id + '/status', changes);
      onSaved({ ...active, ...changes, ...data, userId: active.userId, ministryId: active.ministryId });
      setDrafts(old => ({ ...old, [active._id]: undefined }));
      setNotice({ text: 'Saved changes to “' + active.title + '”.' });
    } catch (error) {
      setNotice({ error: true, text: error.response?.data?.message || 'Could not save changes. Your edits are still here. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  function selectCase(c) {
    setSelected(c._id);
    setNotice(null);
    if (window.matchMedia('(max-width: 850px)').matches) {
      editor.current?.scrollIntoView({ block: 'start' });
      editor.current?.focus({ preventScroll: true });
    }
  }

  return <div className="desk">
    <section className="panel queue">
      <div className="queue-tools">
        <div className="desk-heading">
          <Inbox/><h2>Assigned complaints</h2><span className="case-count">{filtered.length}</span>
          <button className="icon-control ml-auto" aria-label="Refresh complaints" title="Refresh complaints" disabled={busy}
            onClick={async () => { setBusy(true); setNotice(null); try { await refresh(); } finally { setBusy(false); } }}>
            <RefreshCw size={16}/>
          </button>
        </div>
        <label className="case-search">
          <Search size={17}/>
          <input type="search" aria-label="Search assigned complaints" value={query} disabled={busy}
            onChange={e => setQuery(e.target.value)} placeholder="Search title, citizen or reference"/>
        </label>
        <div className="case-pair">
          <select aria-label="Filter by status" disabled={busy} value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All statuses</option>{statuses.map(s => <option key={s}>{s}</option>)}
          </select>
          <select aria-label="Filter by priority" disabled={busy} value={priority} onChange={e => setPriority(e.target.value)}>
            <option value="">All priorities</option>{priorities.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </div>
      <div className="case-list">
        {failed ? <p className="p-5 text-red-700" role="alert">Could not load complaints. <button className="underline" onClick={refresh}>Try again</button></p> :
          !filtered.length ? <div className="p-6 text-center text-slate-500">
            {complaints.length ? <>No matching complaints. <button className="text-primary" onClick={() => {setQuery(''); setStatus(''); setPriority('');}}>Clear filters</button></> : 'No complaints assigned yet.'}
          </div> :
          filtered.map(c => <button key={c._id} className="case-row" disabled={busy} aria-pressed={active._id === c._id} onClick={() => selectCase(c)}>
            <span className="case-meta"><Status value={c.status}/><time>{date(c.createdAt)}</time></span>
            <strong>{c.title || 'Untitled complaint'}<ChevronRight size={17}/></strong>
            <span className="case-meta"><span><UserRound size={14}/>{c.userId?.name || 'Unknown'}</span>
              <span data-priority={c.priority}><Flag size={13}/>{c.priority || 'Medium'}</span></span>
            {c.status !== 'Resolved' && c.resolutionTarget && new Date(c.resolutionTarget) < new Date() &&
              <span className="text-xs font-bold text-red-700">Past target</span>}
            {drafts[c._id] && <small>Unsaved changes</small>}
          </button>)}
      </div>
      <div className="queue-export">Export results
        <button disabled={!filtered.length || failed} onClick={() => exportCSV(filtered)}><FileText size={15}/>CSV</button>
        <button disabled={!filtered.length || failed} onClick={() => exportPDF(filtered)}><Download size={15}/>PDF</button>
      </div>
    </section>
    <section className="panel case-editor" ref={editor} tabIndex={-1} aria-label="Manage complaint">
      <div className="desk-heading"><ClipboardList/><h2>Manage complaint</h2>
        {active && !failed && <Status value={active.status}/>}
      </div>
      {notice && <div className="case-notice" role={notice.error ? 'alert' : 'status'}>
        {!notice.error && <CircleCheck size={17}/>}<span>{notice.text}</span>
        <button aria-label="Dismiss message" onClick={() => setNotice(null)}><X size={16}/></button>
      </div>}
      {failed || !active ? <p className="text-slate-500 text-center p-12">Complaint details will appear here when a case is available.</p> :
      <div key={active._id}>
        <div className="case-info">
          <h3>{active.title || 'Untitled complaint'}</h3>
          <div className="case-facts">
            <span><UserRound/>{active.userId?.name || 'Unknown'}</span>
            <span><CalendarDays/>{date(active.createdAt)}</span>
            {active.location && <span><MapPin/>{active.location}</span>}
            <span><Tag/>{active.projectType || 'General'}</span>
          </div>
          <p>{active.description || 'No description provided.'}</p>
          <ComplaintPriority complaint={active} staff/>
          <ComplaintAnalysis id={active._id} onOpen={id => {
            const related = complaints.find(c => c._id === id);
            if (!related) return refresh();
            setQuery('');
            setStatus('');
            setPriority('');
            selectCase(related);
          }}/>
          <Attachments urls={active.attachments}/>
          <details>
            <summary>Reference and case details</summary>
            <div>Reference · {active._id}</div>
            <div>Budget · ₹{(active.projectBudget || 0).toLocaleString('en-IN')} &nbsp; Spent · ₹{(active.spentAmount || 0).toLocaleString('en-IN')}</div>
            <div>Completion · {active.completionPercentage ?? 0}%</div>
            {active.resolvedAt && <div>Resolved {date(active.resolvedAt)} · {formatDistanceStrict(new Date(active.createdAt), new Date(active.resolvedAt))} after filing</div>}
          </details>
        </div>
        <form onSubmit={save}>
          <fieldset disabled={busy}>
            <legend>Complaint status</legend>
            <div className="case-stages">
              {statuses.map((s,i) => {
                const Icon = [Clock3, RefreshCw, CircleCheck][i];
                return <button type="button" key={s} aria-pressed={draft.status === s} data-status={s}
                  onClick={() => change({ status:s, ...(s !== 'Resolved' && draft.completionPercentage === 100 ? {completionPercentage:0} : {}) })}>
                  <Icon size={16}/>{s}
                </button>;
              })}
            </div>
            <div className="case-pair">
              <label>Priority
                <select value={draft.priority} onChange={e => change({priority:e.target.value})}>
                  {priorities.map(s => <option key={s}>{s}</option>)}
                </select>
              </label>
              {draft.status === 'In Progress' && <label>Work completed (%)
                <input type="number" min="0" max="99" required value={draft.completionPercentage}
                  onChange={e => change({completionPercentage:e.target.value === '' ? '' : Number(e.target.value)})}/>
              </label>}
            </div>
            {draft.status !== 'Resolved' && <label>Confirm a resolution date
              <small>Optional · visible to the citizen after saving</small>
              <input type="date" value={draft.confirmTarget}
                min={new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date())}
                onChange={e => change({ confirmTarget: e.target.value })}/>
            </label>}
            {draft.status === 'In Progress' && <label>Remaining work
              <input value={draft.pendingWork} placeholder="Describe the next step for the citizen" onChange={e => change({pendingWork:e.target.value})}/>
            </label>}
            <label>Official response <small>Visible to the citizen</small>
              <textarea rows={3} value={draft.resolutionRemarks} onChange={e => change({resolutionRemarks:e.target.value})}
                placeholder="Explain what has been done and what the citizen can expect next."/>
            </label>
            <div className="case-actions">
              {dirty && <button type="button" onClick={() => change(initial(active))}>Discard changes</button>}
              <button className="action" type="submit" disabled={!dirty}>{busy ? <Check size={17}/> : <Save size={17}/>}{busy ? 'Saving…' : 'Save changes'}</button>
            </div>
          </fieldset>
        </form>
      </div>}
    </section>
  </div>;
}
