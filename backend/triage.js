// Curated examples for a local nearest-neighbour text classifier. No citizen records.
const examples = [
  ['Critical', 'Possible immediate danger to people', [
    'building collapse people trapped under rubble', 'house on fire flames smoke spreading',
    'major fire spreading in market', 'massive fire in hospital', 'serious accident multiple injuries',
    'gas leak cylinder leaking gas strong smell', 'live electric wire sparking on road',
    'bridge collapse people injured', 'bridge collapsed into river', 'transformer explosion burning near homes',
    'flood water rising families trapped', 'electric shock electrocution exposed live wires',
    'आग लगी है लोग फंसे हैं', 'गैस रिसाव हो रहा है', 'बिजली का तार गिरा करंट लग रहा है',
  ]],
  ['High', 'Possible disruption to an essential service', [
    'no drinking water supply for days', 'contaminated drinking water dirty tap water',
    'power outage electricity cut entire village', 'no electricity for two days',
    'hospital has no medicines oxygen shortage', 'ambulance service unavailable',
    'sewage overflowing into homes', 'sewer water mixing drinking water',
    'पूरे गांव में पानी नहीं आ रहा', 'बिजली नहीं है', 'pani nahi aa raha', 'bijli nahi hai',
  ]],
  ['High', 'Potential public safety risk', [
    'open manhole near school', 'dangerous potholes causing accidents',
    'bridge cracks unsafe structure', 'exposed electrical cables hanging',
    'road blocked emergency access', 'garbage piling up for weeks disease risk',
    'garbage not collected for weeks', 'waste collection stopped for months',
    'traffic lights not working busy intersection', 'flooding road blocked',
    'खुला मैनहोल दुर्घटना खतरा',
  ]],
  ['Medium', 'Local maintenance or service issue', [
    'street light not working', 'streetlight broken repair', 'potholes road repair',
    'leaking water pipe needs maintenance', 'streetlight not working at night',
    'garbage collection missed waste not collected', 'water pipe leaking',
    'blocked drain needs cleaning', 'damaged footpath broken pavement',
    'pension payment delayed', 'application not processed', 'bus service irregular',
    'सड़क में गड्ढे हैं', 'कचरा नहीं उठाया गया',
  ]],
  ['Low', 'Information request or proposed improvement', [
    'request information about scheme eligibility', 'office opening hours enquiry',
    'suggestion plant more trees', 'request install park benches', 'park bench suggestion',
    'repaint faded sign board', 'spelling mistake typo website',
    'request copy certificate', 'beautification of park', 'suggestion improve website design',
    'योजना की जानकारी चाहिए',
  ]],
];

const ignored = new Set('a an the is are was were my our for of on at by to in and please this that from issue complaint urgent priority'.split(' '));
function features(text) {
  const normalized = text.replace(/\bstreet\s*lights?\b/g, 'streetlight')
    .replace(/\bpotholes\b/g, 'pothole').replace(/\bwires\b/g, 'wire');
  const words = (normalized.match(/[\p{L}\p{M}]+/gu) || [])
    .filter(word => !ignored.has(word));
  return new Set([...words, ...words.slice(1).map((word, i) => words[i] + ' ' + word)]);
}

const corpus = examples.flatMap(([priority, reason, texts]) =>
  texts.map(text => ({ priority, reason, terms: features(text) })));
const weights = new Map();
for (const { terms } of corpus) {
  for (const term of terms) weights.set(term, (weights.get(term) || 0) + 1);
}
for (const [term, count] of weights) {
  weights.set(term, Math.log(1 + corpus.length / count) ** 2);
}
function magnitude(terms) {
  let sum = 0;
  for (const term of terms) sum += weights.get(term) || 0;
  return Math.sqrt(sum);
}
for (const row of corpus) row.norm = magnitude(row.terms);

function predictPriority(title, description) {
  const text = (title + '. ' + description).normalize('NFKC').toLowerCase();
  const terms = features(text);
  const norm = magnitude(terms);
  const matches = [];
  for (const row of corpus) {
    let overlap = 0, words = 0;
    for (const term of row.terms) {
      if (!terms.has(term)) continue;
      overlap += weights.get(term);
      if (!term.includes(' ')) words++;
    }
    // A single shared word like "gas" or "school" is not sufficient.
    if (words >= 2 && (words > 2 || !['not', 'working'].every(term => row.terms.has(term) && terms.has(term)))) {
      matches.push({ ...row, score: overlap / (norm * row.norm) });
    }
  }
  matches.sort((a, b) => b.score - a.score);
  const best = matches[0];
  const danger = /\b(gas leak(?:age|ing)?|live (?:electric(?:al)? )?wires?|on fire|(?:massive|major|spreading|raging) fire|fire (?:broke out|spreading)|people trapped|electrocution|(?:building|bridge) collaps(?:e|ed|ing)|bomb threat)\b|गैस रिसाव|आग लगी/u;
  const negated = /\b(?:no|without|false alarm|not|no longer)\b[^.!?\n]{0,22}\b(?:gas leak|fire|trapped|live wire|danger|collapse)/;
  if (negated.test(text)) {
    return { priority: 'High', reason: 'Unclear hazard report. Staff should verify the current risk.', review: true };
  }
  if (danger.test(text)) {
    return { priority: 'Critical', reason: 'The report mentions a possible immediate hazard.', review: true };
  }
  if (!best || best.score < 0.23) {
    return { priority: 'Medium', reason: 'Unclear impact. Staff review is needed to confirm urgency.', review: true };
  }
  const urgent = matches.find(m => ['High', 'Critical'].includes(m.priority) && m.score >= 0.3);
  const result = urgent && !['High', 'Critical'].includes(best.priority) ? urgent : best;
  return { priority: result.priority, reason: result.reason + '.', review: result.priority === 'Critical' || result.score < 0.45 };
}

const targetDays = { Critical: 1, High: 3, Medium: 7, Low: 14 };
for (const priority of Object.keys(targetDays)) {
  const days = Number(process.env['TARGET_DAYS_' + priority.toUpperCase()]);
  if (Number.isInteger(days) && days > 0 && days <= 365) targetDays[priority] = days;
}

function estimate(priority, filedAt) {
  const days = targetDays[priority];
  if (!Number.isInteger(days)) throw new Error('Invalid priority');
  return new Date(new Date(filedAt).getTime() + days * 86400000);
}

function confirmedDate(day, now = new Date()) {
  if (typeof day !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const date = new Date(day + 'T23:59:59.999+05:30');
  if (!(date >= now) || date.toISOString().slice(0, 10) !== day) return null;
  return date;
}

module.exports = { predictPriority, estimate, confirmedDate, targetDays, features };
