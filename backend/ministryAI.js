const { generate, excerpt } = require('./gemini');
const Ministry = require('./models/Ministry');
const Project = require('./models/Project');
const Complaint = require('./models/Complaint');

function projectFacts(p) {
  return {
    title: excerpt(p.title, 140), status: p.status, progressPercent: p.completionPercentage,
    budget: p.projectBudget, spent: p.spentAmount, pending: excerpt(p.pendingWork, 250),
    description: excerpt(p.description, 240),
  };
}

async function review(ministry, complaints, projects, focus) {
  const open = complaints.filter(c => c.status !== 'Resolved');
  const overdue = c => c.resolutionTarget && new Date(c.resolutionTarget) < new Date();
  const urgent = c => ['Critical', 'High'].includes(c.priority);
  const over = p => p.spentAmount > p.projectBudget;
  const held = p => p.status === 'On Hold';
  const metrics = {
    total: complaints.length, open: open.length, urgent: open.filter(urgent).length,
    overdue: open.filter(overdue).length, resolved: complaints.length - open.length,
    projects: projects.length, completed: projects.filter(p => p.status === 'Completed').length,
    onHold: projects.filter(held).length, overBudget: projects.filter(over).length,
    projectBudget: projects.reduce((sum, p) => sum + p.projectBudget, 0),
    projectSpend: projects.reduce((sum, p) => sum + p.spentAmount, 0),
    ministryBudget: ministry.totalBudget, ministrySpend: ministry.spentBudget,
  };
  const risk = p => Number(over(p)) * 2 + Number(held(p));
  const impact = c => Number(urgent(c)) * 2 + Number(Boolean(overdue(c)));
  const sample = open.sort((a,b) => impact(b) - impact(a)).slice(0, 30).map(c => ({
    title: excerpt(c.title, 120), description: excerpt(c.description, 200),
    priority: c.priority, overdue: Boolean(overdue(c)),
  }));
  const portfolio = focus ? [focus] : [...projects].sort((a,b) => risk(b) - risk(a)).slice(0, 20);
  const insights = complaints.length || projects.length ? await generate(
    'Brief the ministry administrator in three short paragraphs, each under 70 words. workload: assess the complete complaint metrics and recurring issues in the open sample. delivery: assess project progress, holds, pending work and spending against individual budgets. actions: recommend two specific next steps tied to evidence. ' +
    'Amounts are INR. Ministry spending and project totals are separate measures. Never extrapolate sample counts or assume deadlines, fraud, causation or links to complaints. State what cannot be inferred. ' +
    (focus ? 'Focus delivery and actions on the selected project, keeping ministry metrics separate.' : 'Use the provided risk-ranked portfolio sample.'),
    { ministry: excerpt(ministry.name, 150), metrics, openSample: sample, projects: portfolio.map(projectFacts) },
    { workload: { type: 'string' }, delivery: { type: 'string' }, actions: { type: 'string' } }
  ) : null;
  return {
    metrics, insights, sampledComplaints: sample.length, sampledProjects: portfolio.length,
    focus: focus ? projectFacts(focus) : null,
  };
}

async function ministryReview(req, res) {
  const scope = { _id: req.params.id };
  if (req.user.role === 'ministry_admin') scope.adminId = req.user._id;
  const ministry = await Ministry.findOne(scope).select('name totalBudget spentBudget').lean();
  if (!ministry) return res.status(404).json({ message: 'Ministry not found' });
  const filter = { ministryId: ministry._id };
  const [complaints, projects] = await Promise.all([
    Complaint.find(filter).select('title description status priority resolutionTarget').sort({ createdAt: -1 }).lean(),
    Project.find(filter).select('title description status completionPercentage spentAmount projectBudget pendingWork').sort({ updatedAt: -1 }).lean(),
  ]);
  const id = req.body?.projectId;
  const focus = projects.find(p => String(p._id) === id);
  if (id != null && !focus) return res.status(404).json({ message: 'Project not found' });
  res.set('Cache-Control', 'no-store').json(await review(ministry, complaints, projects, focus));
}

module.exports = { review, ministryReview };
