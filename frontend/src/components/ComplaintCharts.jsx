import { createElement, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';
import { CircleCheck, ClipboardList, Clock3, Loader } from 'lucide-react';
import { chartHint } from '../utils/chartHint';

const metrics = [
  ['Total', 'Total complaints', ClipboardList, '#2465ed'],
  ['Resolved', 'Resolved', CircleCheck, '#079c74'],
  ['In Progress', 'In progress', Loader, '#8055dd'],
  ['Pending', 'Pending', Clock3, '#ed9214']
];
const number = n => n.toLocaleString('en-IN');
const patterns = [undefined, '7 5', '2 5', '9 4 2 4'];
const counts = (ministries, key) => ministries.map(m => [m.name, number(m.totals[key]), m.color]);

function Trends({ rows, ministries, series }) {
  const data = rows.map((row, i) => ({
    ...row, values: ministries.map(m => m.rows[i][series])
  }));
  const [hover, setHover] = useState('');
  const [period, setPeriod] = useState(null);
  const label = metrics.find(([key]) => key === series)[1];
  return <>
    <div className="trend-legend">
      {ministries.map(m => <span key={m.id} tabIndex={0}
        onPointerEnter={() => setHover(m.id)} onPointerLeave={() => setHover('')}
        onFocus={() => setHover(m.id)} onBlur={() => setHover('')}
        {...chartHint(m.name, [[label, number(m.totals[series]), m.color]])}>
        <i style={{ background: m.color }}/>{m.name}
      </span>)}
    </div>
    <div className="trend-plot">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 18, top: 10, bottom: 6 }}>
          <CartesianGrid stroke="#dce5f2" strokeDasharray="4 4" vertical={false}/>
          <XAxis dataKey="label" axisLine={false} tickLine={false} tickMargin={10} minTickGap={18} height={30}/>
          <YAxis width={44} axisLine={false} tickLine={false} tickMargin={9} allowDecimals={false} domain={[0, max => Math.max(1, max)]}/>
          {ministries.map((m, i) => <Line key={m.id} name={m.name} dataKey={'values[' + i + ']'}
            stroke={m.color} type="linear" strokeWidth={2.8} strokeDasharray={patterns[i % patterns.length]}
            strokeOpacity={!hover || hover === m.id ? 1 : .13}
            dot={rows.length <= 12 && { r: i === 0 ? 4.5 : 2.5, fill: m.color, stroke: 'white', strokeWidth: 1,
              opacity: !hover || hover === m.id ? 1 : .13 }}
            isAnimationActive={false}/>)}
        </LineChart>
      </ResponsiveContainer>
      <div className="periods" onPointerLeave={() => setPeriod(null)} onBlur={() => setPeriod(null)}>
        {data.map((row, i) => <button type="button" key={row.period}
          className={period === i ? 'inspecting' : ''}
          onPointerEnter={() => setPeriod(i)} onFocus={() => setPeriod(i)}
          {...chartHint(row.period + ' · ' + label, ministries.map((m,j) => [m.name, number(row.values[j]), m.color]))}/>)}
      </div>
    </div>
  </>;
}

// Each visible arc is its own interactive target, including when one ministry owns the whole ring.
function arc(start, share) {
  const point = t => [110 + 88 * Math.sin(t * Math.PI * 2), 110 - 88 * Math.cos(t * Math.PI * 2)].join(' ');
  const gap = share === 1 ? 0 : Math.min(.004, share / 5);
  const span = Math.min(.999999, share - gap);
  return 'M ' + point(start + gap / 2) + ' A 88 88 0 ' + (span > .5 ? 1 : 0) + ' 1 ' + point(start + gap / 2 + span);
}

function Distribution({ ministries, totals }) {
  const [view, setView] = useState('ministry');
  const byMinistry = ministries.length > 1 && view === 'ministry';
  const slices = byMinistry ? ministries.map(m => ({
    name: m.name, color: m.color, value: m.totals.Total,
    tip: chartHint(m.name, metrics.map(([key, label,, color]) => [label, number(m.totals[key]), color]))
  })) : metrics.slice(1).map(([key, name,, color]) => ({
    name, color, value: totals[key], tip: chartHint(name, counts(ministries, key))
  }));
  return <section className="panel">
    <div className="chart-head">
      <h3>{byMinistry ? 'Complaint share' : 'Complaint status'}</h3>
      {ministries.length > 1 && <select value={view} aria-label="Group complaints by" onChange={e => setView(e.target.value)}>
        <option value="ministry">Ministry</option><option value="status">Status</option>
      </select>}
    </div>
    <div className="distribution">
      <div className="relative">
        <svg viewBox="0 0 220 220" className="share-ring" aria-label="Complaint distribution">
          <circle cx="110" cy="110" r="88" stroke="#e8eef7" strokeWidth="26" fill="none"/>
          {slices.map((item, i) => item.value > 0 && <path key={i}
            d={arc(slices.slice(0, i).reduce((sum, s) => sum + s.value, 0) / totals.Total, item.value / totals.Total)}
            stroke={item.color} strokeWidth="26" fill="none" {...item.tip}/>)}
        </svg>
        <div className="absolute inset-0 grid place-content-center text-center pointer-events-none">
          <strong>{byMinistry ? number(totals.Total) : totals.Total ? (totals.Resolved / totals.Total * 100).toFixed(1) + '%' : '—'}</strong>
          {byMinistry ? 'Complaints' : 'Resolved'}
        </div>
      </div>
      <div className="share-legend">{slices.map((item,i) => <div className="legend" key={i} tabIndex={0} {...item.tip}>
        <i style={{background:item.color}}/><span>{item.name}</span><b>{number(item.value)}</b>
      </div>)}</div>
    </div>
  </section>;
}

export default function ComplaintCharts({ rows, totals, ministries, sample }) {
  const [series, setSeries] = useState('Total');
  const lines = ministries.length ? ministries : [{
    id: 'overall', name: sample ? 'Sample data' : 'All ministries', rows, totals, color: '#2465ed'
  }];
  return <>
    <div className="metrics">
      {metrics.map(([key, title, Icon, color]) =>
        <article key={key} tabIndex={0} className="panel metric" style={{ '--accent': color }}
          {...chartHint(title, counts(lines, key))}>
          <div className="flex items-center gap-3"><span>{createElement(Icon, { size: 21 })}</span>{title}</div>
          <strong>{number(totals[key])}</strong>
          <div className="spark" aria-hidden="true">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={rows} accessibilityLayer={false} margin={{top:4,bottom:2,left:1,right:1}}>
                <YAxis hide domain={[0, max => Math.max(1, max)]}/>
                <Line dataKey={key} type="monotone" strokeWidth={2.6} stroke={color} dot={false} isAnimationActive={false}/>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </article>)}
    </div>
    <div className="charts">
      <section className="panel">
        <div className="chart-head">
          <h3>Complaint trends</h3>
          <select aria-label="Trend by status" value={series} onChange={e => setSeries(e.target.value)}>
            {metrics.map(([key]) => <option key={key} value={key}>{key === 'Total' ? 'All statuses' : key}</option>)}
          </select>
        </div>
        <Trends rows={rows} ministries={lines} series={series}/>
      </section>
      <Distribution ministries={lines} totals={totals}/>
    </div>
    <p className="text-sm text-slate-500">Hover or touch a chart for ministry details. Complaints are grouped by filing date (IST) and show their current status.</p>
  </>;
}
