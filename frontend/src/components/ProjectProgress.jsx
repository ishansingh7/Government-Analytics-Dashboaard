export default function ProjectProgress({ project }) {
  const budget = project.projectBudget || 0;
  const spent = project.spentAmount || 0;
  const progress = project.status === 'Completed' ? 100 : project.completionPercentage || 0;
  const used = budget ? spent * 100 / budget : 0;
  const over = spent > budget;
  return <div className="min-w-44 text-xs space-y-2">
    <div>
      <div className="flex justify-between gap-3"><span>Work done</span><b>{progress}%</b></div>
      <div className="meter"><i className="bg-violet-500" style={{ width: progress + '%' }}/></div>
    </div>
    <div className={over ? 'text-red-700' : ''}>
      <div className="flex justify-between gap-3"><span>Budget used</span>
        <b>{budget ? used.toLocaleString('en-IN', {maximumFractionDigits: 1}) + '%' : 'No plan'}</b>
      </div>
      <div className="meter"><i className={over ? 'bg-red-500' : 'bg-primary'} style={{ width: Math.min(100, used) + '%' }}/></div>
      {over && <p className="mt-1">₹{(spent - budget).toLocaleString('en-IN')} {budget ? 'over plan' : 'unbudgeted'}</p>}
    </div>
  </div>;
}
