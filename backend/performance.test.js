const test = require('node:test');
const assert = require('node:assert/strict');
const rank = require('./performance');

const ministries = ['A', 'B', 'C'].map(name => ({name, _id:name, totalBudget:100, spentBudget:40}));
const cases = [{_id:'A', totalComplaints:4, resolvedCount:3, avgResolutionTime:36}];
const plan = { ministryId:'A', projectBudget:100, spentAmount:80, status:'Completed' };

test('resolution, delivery and delivery within plan use separate denominators', () => {
  const [a] = rank(ministries, cases, [plan, {...plan, status:'In Progress', completionPercentage:40, spentAmount:150}]);
  assert.equal(a.performanceScore, 62.5);
  assert.equal(a.progress, 70);
  assert.equal(a.avgResolutionTimeDays, 1.5);
  assert.equal(a.utilization, 40);
  assert.equal(a.utilizationOfPlan, 115);
  assert.equal(a.overBudget, 1);
});

test('unavailable measures are excluded, ties share rank and empty records stay unranked', () => {
  const [a,b,c] = rank(ministries, cases, [{...plan, ministryId:'B', status:'In Progress', projectBudget:0}]);
  assert.equal(a.performanceScore, 75);
  assert.equal(b.performanceScore, 0);
  assert.equal(b.withinPlanRate, null);
  assert.equal(b.unbudgetedSpend, 80);
  assert.equal(c.rank, null);
  assert.deepEqual(rank(ministries, [], [plan, {...plan, ministryId:'B'}]).map(m=>m.rank),[1,1,null]);
});

test('completion over budget receives delivery credit only', () => {
  const [a] = rank(ministries, [], [{...plan,spentAmount:120}]);
  assert.equal(a.performanceScore, 60);
  assert.equal(a.withinPlan, 0);
});
