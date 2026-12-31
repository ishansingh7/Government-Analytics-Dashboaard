const { generate, excerpt } = require('./gemini');
const { predictPriority, features } = require('./triage');
const levels = ['Low', 'Medium', 'High', 'Critical'];

function report(c, limit) {
  return { title: excerpt(c.title, 150), description: excerpt(c.description, limit) };
}

async function ask(c, ministries, candidates) {
  const directory = ministries.map((m, index) => ({ index, name: excerpt(m.name, 140), remit: excerpt(m.description, 200) }));
  const ai = await generate([
    'Assess only the primary report for urgency. Critical = immediate physical danger, High = serious service disruption or public risk, Medium = routine repair or unclear, Low = information or improvement. Give one factual reason, flag uncertainty and hazards for review. Never promise dates.',
    'Choose the best responsible ministryIndex from the directory based on duties. Use -1 when uncertain. Explain the fit in routingReason. Give a citizenTip suggesting one useful non-sensitive detail to include or a next step. Avoid medical, legal or repair advice.',
    candidates ? 'For staff, analyze impact in two sentences and suggest one practical verification or assignment action. Return zero-based candidate indices sharing the specific issue across languages. Do not assume a common cause or duplicate incident.' : '',
  ].join(' '), { report: report(c, 3500), directory, candidates }, {
    priority: { type: 'string', enum: levels }, reason: { type: 'string' }, review: { type: 'boolean' },
    ministryIndex: { type: 'integer' }, routingReason: { type: 'string' }, citizenTip: { type: 'string' },
    ...(candidates && {
      analysis: { type: 'string' }, action: { type: 'string' },
      matches: { type: 'array', items: { type: 'integer' } },
    }),
  });
  return ai;
}

function routing(c, ministries, ai) {
  if (ai) {
    const m = ministries[ai.ministryIndex];
    return m ? { id: m._id, name: m.name, reason: ai.routingReason, source: 'gemini' } : null;
  }
  const words = terms(c);
  const ranked = ministries.map(m => {
    const name = features(m.name.toLowerCase());
    const score = [...name].filter(w => !['ministry','department','public','government','services','india'].includes(w) && words.has(w)).length;
    return { m, score };
  }).sort((a,b) => b.score - a.score);
  if (!ranked[0]?.score || ranked[0].score === ranked[1]?.score) return null;
  const { m } = ranked[0];
  return { id: m._id, name: m.name, reason: 'The ministry name matches words in your report. Check its responsibilities before filing.', source: 'local' };
}

function suggestion(c, ai) {
  const local = predictPriority(c.title, c.description);
  if (!ai) return { ...local, source: 'local' };
  if (levels.indexOf(local.priority) >= 2 && levels.indexOf(local.priority) > levels.indexOf(ai.priority)) {
    return { ...local, review: true, source: 'local' };
  }
  return { priority: ai.priority, reason: ai.reason, source: 'gemini',
    review: ai.review || ai.priority === 'Critical' || ai.priority !== local.priority };
}

async function predict(c, ministries = []) {
  const ai = await ask(c, ministries);
  return { ...suggestion(c, ai), routing: routing(c, ministries, ai), ...(ai && { citizenTip: ai.citizenTip }) };
}

function terms(c) {
  const text = (c.title + ' ' + c.description).normalize('NFKC').toLowerCase()
    .replace(/\b(?:not|working|broken|near|area|days|since|need|help|fix|problem|roadside|reported)\b/g, ' ');
  return features(text);
}

async function analyze(c, history, ministries = []) {
  const query = terms(c);
  const ranked = history.map(item => {
    const other = terms(item);
    const shared = [...other].filter(word => query.has(word));
    const score = shared.length / Math.sqrt(query.size * other.size || 1);
    const specific = shared.some(word => /^(streetlight|pothole|manhole|electrocution|sewage)$/.test(word));
    return { item, score, similar: specific || (score >= 0.22 && shared.filter(word => !word.includes(' ')).length >= 2) };
  }).sort((a, b) => b.score - a.score);
  const shortlist = ranked.slice(0, 20);
  const ai = await ask(c, ministries, shortlist.map(row => report(row.item, 320)));
  const indices = new Set(ai?.matches.filter(Number.isInteger));
  const matches = (ai ? shortlist : ranked).filter((row, i) => ai ? indices.has(i) : row.similar)
    .map(({ item }) => ({ _id: item._id, title: item.title, status: item.status, createdAt: item.createdAt }));
  const prediction = suggestion(c, ai);
  return {
    prediction, routing: routing(c, ministries, ai), engine: ai ? 'gemini' : 'local', compared: ai ? shortlist.length : ranked.length,
    analysis: ai?.analysis || prediction.reason,
    action: ai?.action || (matches.length ? 'Compare locations and filing dates before grouping these reports.' : 'Verify the impact and urgency with the reporting team.'),
    matches,
  };
}

module.exports = { predict, analyze };
