import { report } from './report.js';

const palette = ['#175edc', '#d44a19', '#07856f', '#8046cb', '#ca2972', '#047eab', '#92631b', '#4254a7'];

export function ministrySeries(daily, performance, range, now) {
  const groups = new Map(performance.map(m => [m.ministryId, {name: m.ministryName, daily: []}]));
  for (const row of daily) {
    const id = row.ministryId || 'unknown';
    if (!groups.has(id)) groups.set(id, {name: 'Unlisted ministry', daily: []});
    groups.get(id).daily.push(row);
  }
  // IDs stay in creation order even when the leaderboard changes.
  return [...groups.keys()].sort().map((id, i) => {
    const group = groups.get(id);
    const color = palette[i] || 'hsl(' + Math.round(i * 137.508 % 360) + ' 70% 39%)';
    return { id, name: group.name, color, ...report(group.daily, range, false, now) };
  });
}
