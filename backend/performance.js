// Keep ministry accounts and project spending separate. The ledgers can overlap.
const rate = (n, total) => total > 0 ? 100 * n / total : null;
const rounded = n => n == null ? null : Number(n.toFixed(2));

function rankMinistries(ministries, complaints, projects) {
  const cases = new Map(complaints.map(row => [String(row._id), row]));
  const plans = new Map();
  for (const p of projects) {
    const key = String(p.ministryId);
    if (!plans.has(key)) plans.set(key, []);
    plans.get(key).push(p);
  }
  const rows = ministries.map(m => {
    const id = String(m._id);
    const stats = cases.get(id);
    const work = plans.get(id) || [];
    const totalComplaints = stats?.totalComplaints || 0;
    const resolvedComplaints = stats?.resolvedCount || 0;
    const resolution = rate(resolvedComplaints, totalComplaints);
    const complete = p => p.status === 'Completed';
    const budgeted = work.filter(p => p.projectBudget > 0);
    const completed = work.filter(complete).length;
    const withinPlan = budgeted.filter(p => complete(p) && (p.spentAmount || 0) <= p.projectBudget).length;
    const delivery = rate(completed, work.length);
    const onBudget = rate(withinPlan, budgeted.length);
    const metrics = [[resolution, 50], [delivery, 30], [onBudget, 20]].filter(([value]) => value !== null);
    const weights = metrics.reduce((sum, [, weight]) => sum + weight, 0);
    const score = metrics.reduce((sum, [value, weight]) => sum + value * weight, 0);
    const sum = (items, field) => items.reduce((n, p) => n + (p[field] || 0), 0);
    const projectBudget = sum(budgeted, 'projectBudget');
    const projectSpent = sum(budgeted, 'spentAmount');
    return {
      ministryId: id, ministryName: m.name, totalComplaints, resolvedComplaints,
      resolutionRate: rounded(resolution),
      avgResolutionTimeDays: stats?.avgResolutionTime == null ? null : rounded(stats.avgResolutionTime / 24),
      totalBudget: m.totalBudget || 0, spentBudget: m.spentBudget || 0,
      utilization: rounded(rate(m.spentBudget || 0, m.totalBudget)),
      projectBudget, projectSpent, utilizationOfPlan: rounded(rate(projectSpent, projectBudget)),
      unbudgetedSpend: sum(work, 'spentAmount') - projectSpent,
      overBudget: budgeted.filter(p => p.spentAmount > p.projectBudget).length,
      budgeted: budgeted.length, withinPlan, withinPlanRate: rounded(onBudget),
      projects: work.length, completed, completionRate: rounded(delivery),
      planned: work.filter(p => p.status === 'Planned').length,
      onHold: work.filter(p => p.status === 'On Hold').length,
      inProgress: work.filter(p => p.status === 'In Progress').length,
      progress: work.length ? rounded(work.reduce((sum, p) => sum + (complete(p) ? 100 : p.completionPercentage || 0), 0) / work.length) : null,
      performanceScore: weights ? rounded(score / weights) : null
    };
  });
  rows.sort((a,b) => (b.performanceScore ?? -1) - (a.performanceScore ?? -1) || a.ministryName.localeCompare(b.ministryName));
  let rank = null;
  rows.forEach((row, i) => {
    if (row.performanceScore !== rows[i - 1]?.performanceScore) rank = i + 1;
    row.rank = row.performanceScore == null ? null : rank;
  });
  return rows;
}

module.exports = rankMinistries;
