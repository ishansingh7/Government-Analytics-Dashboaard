// Use the same hit targets for mouse, keyboard focus and touch exploration.
export function chartHint(title, lines) {
  return {
    'data-chart-hint': JSON.stringify({ title, lines }),
    'aria-label': [title, ...lines.map(([name, value]) => name + ' ' + value)].join(', ')
  };
}
