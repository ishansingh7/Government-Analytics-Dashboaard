import { useContext, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FilePenLine, RefreshCw } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import useRecords from '../utils/useRecords';
import RecordState from '../components/RecordState';
import ComplaintPriority from '../components/ComplaintPriority';

const colors = {
  Pending: 'bg-amber-50 text-amber-800',
  'In Progress': 'bg-violet-50 text-violet-800',
  Resolved: 'bg-emerald-50 text-emerald-800'
};

export default function CitizenDashboard() {
  const { user } = useContext(AuthContext);
  const { state } = useLocation();
  const { records, failed, retry } = useRecords('/complaints');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const matches = (records || []).filter(c => (!status || c.status === status) &&
    [c.title,c._id,c.ministryId?.name,c.location].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return <div className="space-y-6 max-w-5xl mx-auto">
    <div className="flex items-center justify-between gap-4 flex-wrap">
      <div><p className="text-slate-600">Welcome, {user.name}</p><h1 className="page-head">My complaints</h1></div>
      <Link to="/submit-complaint" className="action"><FilePenLine size={17}/>File a complaint</Link>
    </div>
    {state?.submitted && <p role="status" className="bg-emerald-50 text-emerald-800 p-4 rounded-xl">Complaint submitted. Save your reference number <strong>{state.submitted}</strong> for tracking.</p>}
    <div className="filters">
      <input type="search" placeholder="Search by reference, title, ministry or location" aria-label="Find a complaint" value={query} onChange={e => setQuery(e.target.value)}/>
      <select aria-label="Filter by status" value={status} onChange={e => setStatus(e.target.value)}>
        <option value="">All statuses</option>{Object.keys(colors).map(key => <option key={key}>{key}</option>)}
      </select>
      <button className="action secondary" onClick={retry} aria-label="Refresh complaints"><RefreshCw size={17}/></button>
    </div>
    {!records ? <RecordState failed={failed} retry={retry} name="complaints"/> :
      !matches.length ? <div className="panel text-center p-10">
        {records.length ? <>No matching complaints. <button className="text-primary" onClick={() => {setQuery(''); setStatus('');}}>Clear filters</button></> :
          'Your complaints and official replies will appear here after you file a complaint.'}
      </div> :
      matches.map(c => <article key={c._id} className="panel p-6 space-y-3 break-words">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-xl">{c.title}</h2>
          <span className={'rounded-full px-3 py-1 text-sm font-bold ' + colors[c.status]}>{c.status}</span>
        </div>
        <div className="text-slate-500 text-sm">{c.ministryId?.name} · Filed {new Date(c.createdAt).toLocaleDateString('en-IN')} · Ref. {c._id}</div>
        <p className="text-slate-700 whitespace-pre-line">{c.description}</p>
        <ComplaintPriority complaint={c}/>
        {c.location && <p>Location · {c.location}</p>}
        {c.status === 'In Progress' && <div>
          <label className="text-sm">Work completed · {c.completionPercentage || 0}%<progress className="block w-full accent-primary mt-1" max="100" value={c.completionPercentage || 0}/></label>
          {c.pendingWork && <p>Remaining work · {c.pendingWork}</p>}
        </div>}
        {c.resolutionRemarks && <div className="bg-blue-50 rounded-lg p-4"><strong>Official response</strong><p>{c.resolutionRemarks}</p></div>}
      </article>)}
  </div>;
}
