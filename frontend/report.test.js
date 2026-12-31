import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ministrySeries } from './src/utils/ministrySeries.js';
import { report } from './src/utils/report.js';

const now = Date.parse('2026-12-31T18:30:00Z'); // Midnight in India

test('30 days includes today in India and excludes older filings', () => {
  const { rows, totals } = report([
    { day: '2026-12-02', status: 'Resolved', count: 9 },
    { day: '2026-12-03', status: 'Pending', count: 1 },
    { day: '2027-01-01', status: 'Resolved', count: 3 },
    { day: '2027-01-01', status: 'In Progress', count: 2 }
  ], 30, false, now);
  assert.equal(rows.length, 30);
  assert.equal(rows[0].Total, 1);
  assert.equal(rows.at(-1).Total, 5);
  assert.deepEqual(totals, { Total: 6, Resolved: 3, Pending: 1, 'In Progress': 2 });
});

test('monthly reports include empty periods and never fill gaps with examples', () => {
  const { rows, totals } = report([], 12, false, now);
  assert.equal(rows[0].period, '2026-02');
  assert.equal(rows.at(-1).period, '2027-01');
  assert.equal(totals.Total, 0);
});

test('example counts match the sum of monthly status totals', () => {
  const { rows, totals } = report([], 6, true, now);
  assert.equal(rows.length, 6);
  assert.ok(totals.Total > 0);
  assert.equal(totals.Total, rows.reduce((n, row) => n + row.Resolved + row.Pending + row['In Progress'], 0));
});

test('same-day complaints keep ministry totals, colors and overall counts consistent', () => {
  const ministries = [{ministryId:'b', ministryName:'Sports'}, {ministryId:'a', ministryName:'Health'}];
  const daily = [
    {day:'2027-01-01', status:'Pending', ministryId:'a', count:2},
    {day:'2027-01-01', status:'Pending', ministryId:'b', count:1},
    {day:'2027-01-01', status:'Resolved', ministryId:'b', count:4}
  ];
  const groups = ministrySeries(daily, ministries, 30, now);
  const all = report(daily, 30, false, now);
  assert.equal(all.totals.Pending, 3);
  assert.equal(all.totals.Total, 7);
  assert.deepEqual(groups.map(m => m.rows.at(-1).Total), [2, 5]);
  assert.notEqual(groups[0].color, groups[1].color);
  const changed = ministrySeries(daily, ministries.reverse(), 6, now);
  assert.deepEqual(changed.map(m => m.color), groups.map(m => m.color));
});
