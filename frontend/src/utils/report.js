const statuses = ['Resolved', 'In Progress', 'Pending'];
const day = 86400000;

// Shift to the Indian calendar date and use UTC methods for calendar arithmetic.
export function report(daily, range, sample, now = Date.now()) {
  const today = new Date(now + 5.5 * 3600000);
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  const monthly = range !== 30;
  if (monthly) start.setUTCMonth(today.getUTCMonth() - range + 1, 1);
  else start.setUTCDate(today.getUTCDate() - 29);

  const buckets = new Map();
  const index = new Map();
  for (const row of daily) {
    if (!index.has(row.day)) index.set(row.day, {});
    const counts = index.get(row.day);
    counts[row.status] = (counts[row.status] || 0) + row.count;
  }
  const empty = () => ({ Total: 0, Resolved: 0, 'In Progress': 0, Pending: 0 });
  const totals = empty();
  for (let time = +start; time <= +today; time += day) {
    const date = new Date(time);
    const key = date.toISOString().slice(0, 10);
    const period = monthly ? key.slice(0, 7) : key;
    if (!buckets.has(period)) {
      const label = date.toLocaleDateString('en-GB', { month: 'short', day: monthly ? undefined : 'numeric', timeZone: 'UTC' });
      buckets.set(period, { period, label, ...empty() });
    }
    const bucket = buckets.get(period);
    const values = sample ? example(time / day) : index.get(key);
    for (const status of statuses) {
      const n = values?.[status] ?? 0;
      bucket[status] += n;
      bucket.Total += n;
      totals[status] += n;
      totals.Total += n;
    }
  }
  return { totals, rows: [...buckets.values()] };
}

function example(i) {
  const volume = 83 + 18 * Math.sin(i / 10) + 13 * Math.sin(i / 26) + 16 * Math.cos(i * 1.6);
  return {
    Resolved: Math.round(volume * .72 + 5 * Math.cos(i / 8)),
    'In Progress': Math.round(volume * .18 + 3 * Math.sin(i / 13)),
    Pending: Math.round(volume * .1 + 2 * Math.cos(i / 6))
  };
}

export function download(rows, sample, ministry = '') {
  const data = rows.map(r => [sample ? 'Sample' : 'Live', r.period, r.Total, r.Resolved, r['In Progress'], r.Pending].join(','));
  const safeName = ministry.replace(/^[=+@-]/, "'  const csv = ['Source,Filed (IST),Total,Resolved,In progress,Pending', ...data].join('\r\n');").replaceAll('"', '""');
  const csv = ['Source,Filed (IST),Total,Resolved,In progress,Pending' + (ministry ? ',Ministry' : ''),
    ...data.map(line => ministry ? line + ',"' + safeName + '"' : line)].join('\r\n');
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  link.download = (sample ? 'sample-' : '') + 'grievances-' + rows[0].period + '.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}