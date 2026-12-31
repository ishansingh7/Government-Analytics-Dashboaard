import { useState } from 'react';
import { Landmark, BriefcaseBusiness, Timer, Files, Download } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { report, download } from '../utils/report';

const number = value => value.toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default function AdminOverview({ analytics, ministries, children, workspaceFirst }) {
  const [range, setRange] = useState(30);
  const { overall, performance = [], daily = [] } = analytics;
  const { totalComplaints, resolvedComplaints, pendingComplaints, avgResolutionTimeHours } = overall;
  const { rows, totals } = report(daily, range, false);
  const projects = performance.reduce((sum, row) => sum + row.projects, 0);
  const completed = performance.reduce((sum, row) => sum + row.completed, 0);
  const stats = [
    [Landmark, 'Active ministries', ministries.length, ministries.filter(m => m.adminId).length + ' with an administrator'],
    [Files, 'Total grievances', totalComplaints, number(totalComplaints - resolvedComplaints) + ' open grievances'],
    [BriefcaseBusiness, 'Projects completed', completed, number(projects) + ' total projects'],
    [Timer, 'Avg. resolution time', avgResolutionTimeHours, 'Across resolved grievances'],
  ];
  const inProgress = analytics.statusDistribution['In Progress'];
  const percent = n => totalComplaints ? n / totalComplaints * 100 : 0;
  const statuses = [
    ['Resolved', resolvedComplaints, '#079c80'],
    ['In progress', inProgress, '#316df0'],
    ['Pending', pendingComplaints, '#f4ac36'],
  ];
  return <>
    <div className="ga-stats">
      {stats.map(([Icon, title, value, note]) => <article className="panel" key={title}>
        <div><span><Icon size={19}/></span>{title}</div>
        <strong>{value == null ? '—' : number(value)}{Icon === Timer && value != null && <small> hrs</small>}</strong>
        <p>{note}</p>
      </article>)}
    </div>
    {workspaceFirst && children}
    <div className="ga-charts">
      <section className="panel">
        <header>
          <h2>Grievance trends</h2>
          <select aria-label="Grievance trend period" value={range} onChange={event => setRange(Number(event.target.value))}>
            <option value={30}>Last 30 days</option>
            <option value={6}>Last 6 months</option>
            <option value={12}>Last 12 months</option>
          </select>
          <button title="Download trend data as CSV" aria-label="Download trend data as CSV" onClick={() => download(rows, false)}><Download size={16}/></button>
        </header>
        <div className="ga-key"><i/>Filed <b>{number(totals.Total)}</b><i/>Of those, resolved <b>{number(totals.Resolved)}</b></div>
        <div className="ga-plot">
          {totals.Total ? <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={rows} margin={{ top: 10, right: 14, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="ga-volume" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#326df0" stopOpacity={0.22}/>
                  <stop offset="100%" stopColor="#326df0" stopOpacity={0.015}/>
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="#dde6f3" strokeDasharray="4 4"/>
              <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={18} tickMargin={10}/>
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={38} tickCount={5}/>
              <Tooltip contentStyle={{borderRadius:10, borderColor:'#dae5f3'}}/>
              <Area type="monotone" dataKey="Total" name="Filed" stroke="#316df0" strokeWidth={2.7} fill="url(#ga-volume)" isAnimationActive={false}/>
              <Area type="monotone" dataKey="Resolved" name="Of those, resolved" stroke="#079c80" strokeWidth={2.3} fill="none" isAnimationActive={false}/>
            </AreaChart>
          </ResponsiveContainer> : <p>No grievances filed in this period.</p>}
        </div>
      </section>
      <section className="panel">
        <header><h2>Grievance status</h2><span>All time</span></header>
        <div className="ga-distribution">
          <div className="ga-ring" style={{'--resolved': percent(resolvedComplaints)+'%', '--started': percent(resolvedComplaints + inProgress)+'%', '--rest': totalComplaints ? '#f4ac36' : '#e7edf6'}}>
            <div><strong>{totalComplaints ? number(Number(overall.resolutionRate))+'%' : '—'}</strong>Resolved</div>
          </div>
          <div>{statuses.map(([label, count, color]) => <div className="ga-status" key={label}>
            <i style={{background:color}}/>{label}<b>{number(count)}</b>
          </div>)}</div>
        </div>
      </section>
    </div>
    {!workspaceFirst && children}
  </>;
}
