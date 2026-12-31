import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import useRecords from '../utils/useRecords';
import RecordState from '../components/RecordState';

export default function MinistryDirectory() {
  const { records, failed, retry } = useRecords('/ministries');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('name');
  const ministries = (records || [])
    .filter(m => [m.name, m.description].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a,b) => sort === 'name' ? a.name.localeCompare(b.name) : b[sort] - a[sort]);
  return <div className="space-y-6">
    <div>
      <h1 className="page-head">Ministry directory</h1>
      <p className="text-slate-600">Explore complaint resolution, budgets and projects by ministry.</p>
    </div>
    <div className="filters">
      <input type="search" aria-label="Search ministries" placeholder="Search ministries by name or keyword" value={query} onChange={e => setQuery(e.target.value)}/>
      <select aria-label="Sort ministries" value={sort} onChange={e => setSort(e.target.value)}>
        <option value="name">Name (A–Z)</option><option value="totalBudget">Highest budget</option><option value="spentBudget">Highest spending</option>
      </select>
    </div>
    {!records ? <RecordState failed={failed} retry={retry} name="ministries"/> :
      !ministries.length ? <div className="panel text-center p-12">
        <Landmark size={36} className="mx-auto mb-4 text-primary"/>
        {records.length ? <>No matching ministries. <button className="text-primary" onClick={() => setQuery('')}>Clear search</button></> :
          'The directory will appear here once an administrator adds a ministry.'}
      </div> :
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ministries.map(m => {
          const usage = m.totalBudget ? Math.round(m.spentBudget / m.totalBudget * 100) : 0;
          return <Link key={m._id} to={'/ministries/' + m._id + '/analytics'} className="panel flex flex-col p-6 hover:shadow-md">
            <Landmark className="text-primary mb-4"/>
            <h2 className="font-bold text-xl">{m.name}</h2>
            <p className="text-sm text-slate-500 mt-2 mb-5 grow">{m.description}</p>
            <div className="flex justify-between text-sm">
              <span>Budget used</span><strong>{m.totalBudget ? usage + '%' : 'Unallocated'}</strong>
            </div>
            <div className="bg-slate-100 rounded-full my-3 h-2"><div className="bg-primary rounded-full h-full" style={{width: Math.min(100, usage) + '%'}}/></div>
            <span className="text-sm text-slate-500">₹{m.spentBudget.toLocaleString('en-IN')} of ₹{m.totalBudget.toLocaleString('en-IN')}</span>
            <span className="text-primary font-bold flex items-center gap-2 mt-6">View analytics <ArrowRight size={17}/></span>
          </Link>;
        })}
      </div>}
  </div>;
}