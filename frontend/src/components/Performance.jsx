import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CircleCheck, Wallet, BriefcaseBusiness, Trophy, ChevronDown, Info } from 'lucide-react';
import { chartHint } from '../utils/chartHint';
import useRecords from '../utils/useRecords';
import RecordState from './RecordState';

const number = n => n.toLocaleString('en-IN', { maximumFractionDigits: 2 });
const rupees = n => '₹' + number(n);
const percent = n => n == null ? '—' : number(n) + '%';
const colors = ['#1760db', '#089873', '#8558d6', '#ea971a'];

function Meter({ value, color = colors[0] }) {
  return <div className="meter" aria-hidden="true">
    <i style={{ width: Math.min(100, Math.max(0, value || 0)) + '%', background: color }}/>
  </div>;
}

function Budget({ title, spent, plan, rate, ministry, accent }) {
  const scale = Math.max(spent, plan, 1);
  const over = spent > plan;
  return <div className="budget-lines" {...(accent ? chartHint(ministry, [
    [title, percent(rate), accent], ['Plan', rupees(plan), '#94b6f6'], ['Spent', rupees(spent), over ? '#d94454' : colors[0]]
  ]) : {})}>
    <strong>{title}<span className={over ? 'text-red-700' : ''}>{percent(rate)}</span></strong>
    <div>Plan <b>{rupees(plan)}</b></div>
    <Meter value={plan / scale * 100} color="#94b6f6"/>
    <div>Spent <b>{rupees(spent)}</b></div>
    <Meter value={spent / scale * 100} color={over ? '#d94454' : colors[0]}/>
    {over && <p className="text-red-700 font-bold mt-2">{rupees(spent - plan)} over plan</p>}
  </div>;
}

function Breakdown({ row: m, count, focused, accent }) {
  const hint = (label, value) => accent ? chartHint(m.ministryName, [[label, value, accent]]) : {};
  const statuses = [['Completed', m.completed, colors[1]], ['In progress', m.inProgress, colors[2]],
    ['On hold', m.onHold, colors[3]], ['Planned', m.planned, '#9aafc9']];
  return <div className="performance-detail">
    <div className="detail-head">
      <div>
        <h3>{accent && <i className="ministry-dot" style={{background:accent}}/>}{m.ministryName}</h3>
        <span>{m.rank ? 'Rank ' + m.rank + ' of ' + count + ' · Score ' + number(m.performanceScore) + ' / 100' : 'Unranked'}</span>
      </div>
      {focused ? <Link className="plain text-primary" to="/leaderboard">Compare ministries <ArrowRight size={16}/></Link> :
        <Link className="plain text-primary" to={'/ministries/' + m.ministryId + '/analytics'}>Ministry details <ArrowRight size={16}/></Link>}
    </div>
    <div className="performance-grid">
      <article>
        <h4><CircleCheck/>Complaint resolution</h4>
        <div {...hint("Resolved", percent(m.resolutionRate))} className="resolution-ring" style={{'--portion': (m.resolutionRate || 0) + '%'}}>
          <div><strong>{percent(m.resolutionRate)}</strong>Resolved</div>
        </div>
        <div className="detail-line">Received <b>{number(m.totalComplaints)}</b></div>
        <div className="detail-line">Resolved <b>{number(m.resolvedComplaints)}</b></div>
        <div className="detail-line">Open <b>{number(m.totalComplaints - m.resolvedComplaints)}</b></div>
        <div className="detail-line">Avg. time to resolve <b>{m.avgResolutionTimeDays == null ? '—' : m.avgResolutionTimeDays + ' days'}</b></div>
      </article>
      <article>
        <h4><BriefcaseBusiness/>Project delivery</h4>
        <div className="project-total"><strong>{m.completed} / {m.projects}</strong> projects completed</div>
        <div className="stack" aria-hidden="true">
          {statuses.map(([status, n, color]) => <i {...hint(status, n)} key={status} style={{width: 100 * n / (m.projects || 1) + '%', background:color}}/>)}
        </div>
        {statuses.map(([status, n, color]) => <div {...hint(status, n)} className="detail-line" key={status}>
          <i style={{background:color}}/>{status}<b>{n}</b>
        </div>)}
        <div className="detail-line">Average progress <b>{percent(m.progress)}</b></div>
        <div {...hint("Average progress", percent(m.progress))}><Meter value={m.progress} color={colors[2]}/></div>
        <div className="detail-line">Completed within budget <b>{m.withinPlan} / {m.budgeted}</b></div>
      </article>
      <article>
        <h4><Wallet/>Budget vs. spending</h4>
        <Budget ministry={m.ministryName} accent={accent} title="Ministry allocation" spent={m.spentBudget} plan={m.totalBudget} rate={m.utilization}/>
        <Budget ministry={m.ministryName} accent={accent} title="Budgeted projects" spent={m.projectSpent} plan={m.projectBudget} rate={m.utilizationOfPlan}/>
        {m.overBudget > 0 && <p className="text-red-700 mt-1">{m.overBudget} {m.overBudget === 1 ? 'project' : 'projects'} over budget</p>}
        {m.unbudgetedSpend > 0 && <p className="text-amber-800 mt-1">Without a project budget · {rupees(m.unbudgetedSpend)}</p>}
      </article>
    </div>
    <p className="text-xs text-slate-500 mt-4">Ministry and project spending are recorded separately and may overlap. Each pair of bars uses its own scale.</p>
  </div>;
}

function Method() {
  return <details className="method">
    <summary><Info size={16}/>How overall scores work <ChevronDown size={15}/></summary>
    <p>Complaint resolution contributes 50%, completed projects 30%, and budgeted projects completed within their plan 20%. Each rate uses all relevant records, including open work. Missing measures are excluded and the remaining weights are scaled to 100%. Ministries with no complaints or projects are unranked. Equal scores share a rank.</p>
    <p>Budget use is spending divided by allocation. An overrun can exceed 100%. Average progress uses the completion percentage of each project, and completed projects count as 100%.</p>
  </details>;
}

export default function Performance({ rows, compact = false, ministryId, ministryColors }) {
  const [selected, setSelected] = useState('');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('performanceScore');
  if (!rows) return <p role="status" className="panel p-6">Ministry comparisons are unavailable. Refresh to try again.</p>;
  if (!rows.length) return <p className="panel p-6">Ministry comparisons will appear once a ministry is added.</p>;
  const ranked = rows.filter(m => m.rank != null);
  if (ministryId) {
    const current = rows.find(m => m.ministryId === ministryId);
    return current ? <section className="performance panel"><Breakdown row={current} count={ranked.length} focused/><Method/></section> : null;
  }
  const visible = rows.filter(m => m.ministryName.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => (b[sort] ?? -1) - (a[sort] ?? -1)).slice(0, compact ? 5 : rows.length);
  const current = visible.find(m => m.ministryId === selected) || visible[0];
  return <section className="performance panel">
    <div className="detail-head">
      <div>
        <h3><Trophy size={21} className="text-amber-500"/>Ministry performance</h3>
        <span>All time · {ranked.length} {ranked.length === 1 ? 'ministry' : 'ministries'} ranked</span>
      </div>
      {compact && <Link className="plain text-primary" to="/leaderboard">Full leaderboard <ArrowRight size={16}/></Link>}
    </div>
    <div className="filters my-5">
      <input type="search" aria-label="Search rankings" placeholder="Search ministry rankings" value={query} onChange={e => setQuery(e.target.value)}/>
      <select aria-label="Compare ministries by" value={sort} onChange={e => {setSort(e.target.value); setSelected('');}}>
        <option value="performanceScore">Overall score</option>
        <option value="resolutionRate">Resolution rate</option>
        <option value="resolvedComplaints">Problems solved</option>
        <option value="completionRate">Project completion</option>
        <option value="withinPlanRate">Completed within budget</option>
        <option value="utilization">Ministry budget use</option>
      </select>
    </div>
    <p className="text-sm text-slate-600 mb-3">Select a ministry to inspect its results below. Rank always reflects the overall score.</p>
    {current ? <>
      <div className="rank-grid headings" aria-hidden="true">
        <span>Rank & ministry</span><span>Resolved</span><span>Projects done</span><span>Within plan</span><span>Budget used</span><span>Score / 100</span>
      </div>
      {visible.map(m => <button type="button" key={m.ministryId} aria-pressed={m === current} className="rank-grid rank-row" onClick={() => setSelected(m.ministryId)}>
        <strong>{ministryColors && <i className="ministry-dot" style={{background:ministryColors.get(m.ministryId)}}/>}<span>{m.rank ? '#' + m.rank : '—'}</span>{m.ministryName}</strong>
        {[[m.resolutionRate, 'Resolved', m.resolvedComplaints, m.totalComplaints],
          [m.completionRate, 'Projects done', m.completed, m.projects],
          [m.withinPlanRate, 'Within plan', m.withinPlan, m.budgeted],
          [m.utilization, 'Budget used']].map(([value, label, n, total], i) =>
          <span key={label} {...(ministryColors ? chartHint(m.ministryName, [[label, percent(value), ministryColors.get(m.ministryId)]]) : {})}><small>{label}</small>{percent(value)}{total > 0 && <em> {n}/{total}</em>}
            <Meter value={value} color={value > 100 ? '#d94454' : colors[i]}/>
          </span>)}
        <b><small>Score</small>{m.performanceScore ?? '—'}</b>
      </button>)}
      <Breakdown row={current} count={ranked.length} accent={ministryColors?.get(current.ministryId)}/>
    </> : <p role="status">No matching ministries.</p>}
    <Method/>
  </section>;
}

export function MinistryPerformance({ ministryId }) {
  const { records, failed, retry } = useRecords('/analytics');
  if (!records) return <RecordState failed={failed} retry={retry} name="ministry performance"/>;
  return <Performance rows={records.performance} ministryId={ministryId}/>;
}
