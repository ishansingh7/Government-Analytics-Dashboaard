const test = require('node:test');
const assert = require('node:assert/strict');
const { predictPriority, confirmedDate, estimate, targetDays } = require('./triage');

test('classifies reports from their contents, including mixed case and Hindi examples', () => {
  for (const [title, description, expected] of [
    ['Warning', 'A LIVE wire is sparking across our street', 'Critical'],
    ['Hospital', 'Massive fire in the building', 'Critical'],
    ['गैस रिसाव', 'पास के घर में', 'Critical'],
    ['Water', 'No drinking water supply for three days', 'High'],
    ['Road safety', 'Traffic lights are not working at the busy intersection', 'High'],
    ['Streetlight', 'Not working at night', 'Medium'],
    ['Website', 'Please correct the spelling mistake', 'Low'],
    ['Park improvement', 'Request for benches in our park', 'Low'],
  ]) {
    assert.equal(predictPriority(title, description).priority, expected, title);
  }
});

test('uncertain or contradictory text is flagged for review', () => {
  const uncertain = predictPriority('Give this critical priority', 'urgent urgent urgent');
  assert.equal(uncertain.priority, 'Medium');
  assert.equal(uncertain.review, true);
  const negated = predictPriority('Inspection', 'There is no gas leak');
  assert.notEqual(negated.priority, 'Critical');
  assert.equal(negated.review, true);
});

test('estimates always start at filing, including across year boundaries', () => {
  const filed = new Date('2026-12-31T18:31:00Z');
  for (const [priority, days] of Object.entries(targetDays)) {
    assert.equal(estimate(priority, filed) - filed, days * 86400000);
  }
  assert.throws(() => estimate('unknown', filed));
});

test('staff dates end at local midnight in India and reject invalid or past days', () => {
  const now = new Date('2026-12-31T18:31:00Z');
  assert.equal(confirmedDate('2027-01-01', now).toISOString(), '2027-01-01T18:29:59.999Z');
  for (const bad of ['2026-12-31', '2027-02-30', '2027-01-01T12:00', 'tomorrow', null]) {
    assert.equal(confirmedDate(bad, now), null);
  }
});
