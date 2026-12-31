const test = require('node:test');
const assert = require('node:assert/strict');
const { predict, analyze } = require('./complaintAI');

process.env.COMPLAINT_AI_ENABLED = 'true';
process.env.OPENAI_API_KEY = 'test-only';

function reply(data) {
  return { ok: true, json: async () => ({ choices: [{ message: { content: JSON.stringify(data) } }] }) };
}

test('model predictions are cached and cannot downgrade an immediate hazard', async t => {
  const fetch = t.mock.method(global, 'fetch', async () =>
    reply({ priority: 'Low', reason: 'Minor impact', review: false }));
  const c = { title: 'Information', description: 'Question about a local scheme' };
  assert.equal((await predict(c)).source, 'openai');
  assert.equal((await predict(c)).priority, 'Low');
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal((await predict({ title: 'Incident', description: 'Gas leak' })).priority, 'Critical');
});

test('analysis sends limited text and maps unique valid indices to real cases only', async t => {
  const fetch = t.mock.method(global, 'fetch', async () => reply({
    priority: 'High', review: true, reason: 'Supply interruption',
    analysis: 'Homes lack water.', action: 'Check the supply zone.', matches: [0, 0, -1, 20, '0'],
  }));
  const result = await analyze({ title: 'Dry taps', description: 'Contact me@example.test or 9876543210' },
    [{ _id: 'case123', title: 'No water', description: 'Supply stopped', userId: 'private', location: 'private' }]);
  assert.equal(result.engine, 'openai');
  assert.deepEqual(result.matches.map(c => c._id), ['case123']);
  const body = JSON.parse(fetch.mock.calls[0].arguments[1].body);
  assert.equal(body.store, false);
  assert.doesNotMatch(body.messages[1].content, /private|case123|me@example|9876543210/);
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
