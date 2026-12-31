import { useMemo, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ChevronDown, Download, FilePenLine, RefreshCw, Search } from 'lucide-react';
import ChartHints from '../components/ChartHints';
import ComplaintCharts from '../components/ComplaintCharts';
import { ministrySeries } from '../utils/ministrySeries';
import { AuthContext } from '../context/AuthContext';
import Performance from '../components/Performance';
import api from '../utils/api';
import { report, download } from '../utils/report';

const number = n => n.toLocaleString('en-IN');

function Hero() {
  const { user } = useContext(AuthContext);
  return <section className="hero">
    <div className="wrap">
      <div className="hero-copy">
        <h1>Public Grievance<br/><span>Dashboard</span></h1>
        <p>Track complaints, explore ministry performance and see how public grievances are resolved across India.</p>
        <div className="flex flex-wrap gap-3">
          {(!user || user.role === 'citizen') &&
            <Link className="action" to="/submit-complaint" target={user ? undefined : "_blank"} rel="noopener noreferrer"><FilePenLine size={18}/>File a complaint</Link>}
          <Link className="action secondary" to="/dashboard" target={user ? undefined : "_blank"} rel="noopener noreferrer"><Search size={18}/>{user && user.role !== 'citizen' ? 'My dashboard' : 'Track complaint'}</Link>
        </div>
      </div>
    </div>
  </section>;
}

export default function Home() {
  const [now, setNow] = useState(Date.now);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState(12);
  const [filter, setFilter] = useState('');
  const [preview, setPreview] = useState(true);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    const onFocus = () => setRefresh(n => n + 1);
    window.addEventListener('focus', onFocus);
    const controller = new AbortController();
    api.get('/analytics', { signal: controller.signal })
      .then(res => { setNow(Date.now()); setData(res.data); })
      .catch(() => { if (!controller.signal.aborted) setData(null); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => {
      window.removeEventListener('focus', onFocus);
      controller.abort();
    };
  }, [refresh]);
  const empty = !data?.overall?.totalComplaints;
  const legacy = !empty && !Array.isArray(data.daily);
  const sample = empty && (!data || preview);
  const { all, groups } = useMemo(() => {
    const daily = data?.daily || [];
    return {
      all: report(daily, range, sample, now),
      groups: ministrySeries(daily, data?.performance || [], range, now)
    };
  }, [data, range, sample, now]);
  const selected = !sample && groups.find(m => m.id === filter);
  const { rows, totals } = selected || all;
  const visible = sample ? [] : selected ? [selected] : groups;
  const colors = new Map(groups.map(m => [m.id, m.color]));
  return <>
    <Hero/>
    <ChartHints>
      <div className="toolbar">
        <h2>Complaint analytics</h2>
        {empty && !loading && <button className="badge" title={data ? 'No complaints recorded' : 'Server unavailable'}
          onClick={() => setPreview(!preview)} disabled={!data}>{sample ? (data ? 'Sample data' : 'Offline · Sample data') : 'No records'}{data && <RefreshCw size={12}/>}</button>}
        <div className="tools">
          <button className="control" aria-label="Refresh analytics" title="Refresh analytics" disabled={loading} onClick={() => { setLoading(true); setRefresh(refresh + 1); }}><RefreshCw size={16} className={loading ? 'animate-spin' : ''}/></button>
          {!sample && groups.length > 0 && <select className="control ministry-filter" aria-label="Filter complaints by ministry" value={selected?.id || ''} onChange={e => setFilter(e.target.value)}>
            <option value="">All ministries</option>
            {groups.map(m => <option value={m.id} key={m.id}>{m.name}</option>)}
          </select>}
          <label className="control">
            <CalendarDays size={16}/>
            <select aria-label="Reporting period" value={range} onChange={e => setRange(Number(e.target.value))}>
              <option value={30}>Last 30 days</option><option value={6}>Last 6 months</option><option value={12}>Last 12 months</option>
            </select><ChevronDown size={15}/>
          </label>
          <button className="control" disabled={loading || legacy} onClick={() => download(rows, sample, selected?.name)}><Download size={16}/>Export CSV</button>
        </div>
      </div>
      {loading ? <div className="panel p-12 text-center" role="status">Loading analytics…</div> : legacy ? <p className="panel p-6" role="status">The server needs an update to show trends by date. All-time complaints - {number(data.overall.totalComplaints)} received - {number(data.overall.resolvedComplaints)} resolved</p> : <ComplaintCharts rows={rows} totals={totals} ministries={visible} sample={sample}/>}
      {!loading && <Performance rows={data?.performance} compact ministryColors={colors}/>}
    </ChartHints>
  </>;
}