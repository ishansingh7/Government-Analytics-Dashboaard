const test = require('node:test');
const assert = require('node:assert/strict');
const { predict, analyze } = require('./complaintAI');

process.env.COMPLAINT_AI_ENABLED = 'true';
process.env.GEMINI_API_KEY = 'test-only';

function reply(data) {
  const text = JSON.stringify({ ministryIndex: -1, routingReason: 'Uncertain', citizenTip: 'Include the date', ...data });
  return { ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text }] } }] }) };
}

test('model predictions are cached and cannot downgrade an immediate hazard', async t => {
  const fetch = t.mock.method(global, 'fetch', async () =>
    reply({ priority: 'Low', reason: 'Minor impact', review: false }));
  const c = { title: 'Information', description: 'Question about a local scheme' };
  assert.equal((await predict(c)).source, 'gemini');
  assert.equal((await predict(c)).priority, 'Low');
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal((await predict({ title: 'Incident', description: 'Gas leak' })).priority, 'Critical');
});

test('automatic preview and filing share an in-flight model request', async t => {
  const fetch = t.mock.method(global, 'fetch', async () =>
    reply({ priority: 'Medium', reason: 'Routine maintenance', review: false }));
  const report = { title: 'Repair', description: 'Park gate needs paint' };
  const [preview, filed] = await Promise.all([predict(report), predict(report)]);
  assert.equal(preview.source, 'gemini');
  assert.deepEqual(preview, filed);
  assert.equal(fetch.mock.callCount(), 1);
});

test('analysis sends limited text and maps unique valid indices to real cases only', async t => {
  const fetch = t.mock.method(global, 'fetch', async () => reply({
    priority: 'High', review: true, reason: 'Supply interruption',
    analysis: 'Homes lack water.', action: 'Check the supply zone.', matches: [0, 0, -1, 20],
  }));
  const result = await analyze({ title: 'Dry taps', description: 'Contact me@example.test or 9876543210' },
    [{ _id: 'case123', title: 'No water', description: 'Supply stopped', userId: 'private', location: 'private' }]);
  assert.equal(result.engine, 'gemini');
  assert.deepEqual(result.matches.map(c => c._id), ['case123']);
  const body = JSON.parse(fetch.mock.calls[0].arguments[1].body);
  assert.equal(body.generationConfig.responseMimeType, 'application/json');
  assert.doesNotMatch(body.contents[0].parts[0].text, /private|case123|me@example|9876543210/);
});

test('invalid model output and timeouts preserve local triage and matching', async t => {
  const fetch = t.mock.method(global, 'fetch', async () => reply({ priority: 'invalid' }));
  const report = { title: 'Street lights', description: 'Not working' };
  assert.equal((await predict(report)).source, 'local');
  fetch.mock.mockImplementation(async () => { throw Error('timeout'); });
  const result = await analyze(report, [
    { _id: 1, title: 'Broken streetlight', description: 'Dark at night' },
    { _id: 2, title: 'Broken tap', description: 'Not working' },
  ]);
  assert.equal(result.engine, 'local');
  assert.deepEqual(result.matches.map(c => c._id), [1]);
});

test('Gemini can suggest only ministries in the server directory', async t => {
  const directory = [{ _id: 'a', name: 'Education' }, { _id: 'b', name: 'Water' }];
  const answer = { priority: 'High', reason: 'Disruption', review: true, ministryIndex: 1, routingReason: 'Supply' };
  const fetch = t.mock.method(global, 'fetch', async () => reply(answer));
  const c = { title: 'Supply', description: 'No water today' };
  const result = await predict(c, directory);
  assert.equal(result.routing.id, 'b');
  assert.equal(result.routing.name, 'Water');
  assert.equal(result.citizenTip, 'Include the date');
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.match(url, /^https:\/\/generativelanguage\.googleapis\.com\/v1beta\/models\/.+:generateContent$/);
  assert.equal(options.headers['x-goog-api-key'], 'test-only');
  answer.ministryIndex = 42;
  assert.equal((await predict({ ...c, title: 'Another case' }, directory)).routing, null);
});

test('ministry totals cover all projects while the Gemini project review uses only the chosen project', async t => {
  const { review } = require('./ministryAI');
  const insights = { workload: 'One urgent report', delivery: 'On hold', actions: 'Check the schedule' };
  const fetch = t.mock.method(global, 'fetch', async () => ({
    ok: true, json: async () => ({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(insights) }] } }] }),
  }));
  const focus = { title: 'Waterworks', projectBudget: 500, spentAmount: 600, status: 'On Hold' };
  const result = await review({ name: 'Water' }, [
    { status: 'Resolved', priority: 'Critical', title: 'Excluded report' },
    { status: 'Pending', priority: 'High', resolutionTarget: '2020-01-01', location: 'Excluded address' },
  ], [focus, { title: 'Excluded project', projectBudget: 400, spentAmount: 200, status: 'Completed' }], focus);
  assert.deepEqual(result.insights, insights);
  assert.equal(result.metrics.open, 1);
  assert.equal(result.metrics.urgent, 1);
  assert.equal(result.metrics.overdue, 1);
  assert.equal(result.metrics.projectSpend, 800);
  assert.equal(result.metrics.overBudget, 1);
  assert.equal(result.metrics.onHold, 1);
  const input = JSON.parse(fetch.mock.calls[0].arguments[1].body).contents[0].parts[0].text;
  assert.match(input, /Waterworks/);
  assert.doesNotMatch(input, /Excluded/);
});
