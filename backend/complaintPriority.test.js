const test = require('node:test');
const assert = require('node:assert/strict');
const Complaint = require('./models/Complaint');
const Ministry = require('./models/Ministry');
const { previewPriority, createComplaint, updateComplaintStatus } = require('./controllers/complaintController');
const { estimate, targetDays } = require('./triage');

async function request(handler, body, role = 'citizen') {
  const res = {
    code: 200,
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; },
  };
  await handler({ body, user: { role, _id: '123456789012345678901234' }, params: { id: 'case' } }, res);
  return res;
}

test('filing uses the preview prediction and ignores client-supplied priority and dates', async t => {
  t.mock.method(Ministry, 'find', () => ({ select() { return this; }, sort() { return this; }, lean: async () => [] }));
  t.mock.method(Ministry, 'exists', async () => true);
  t.mock.method(Complaint, 'create', async fields => {
    const record = new Complaint(fields);
    await record.validate();
    return record;
  });
  const body = { title: 'Road', description: 'Live wire sparking', ministryId: '123456789012345678901235' };
  const preview = await request(previewPriority, body);
  const { code, data } = await request(createComplaint, { ...body, priority: 'Low', resolutionTarget: '2099-01-01' });
  assert.equal(code, 201);
  assert.equal(data.priority, 'Critical');
  assert.deepEqual(preview.data, { ...data.prediction.toObject(), days: targetDays.Critical });
  assert.deepEqual(data.resolutionTarget, estimate(data.priority, data.createdAt));
});

test('staff priority edits recalculate estimates from filing and preserve confirmed dates', async t => {
  const record = new Complaint({ createdAt: new Date('2026-01-01'), priority: 'Low' });
  t.mock.method(Complaint, 'findOne', async () => record);
  t.mock.method(record, 'save', async () => record);
  const update = body => request(updateComplaintStatus, body, 'gov_admin');
  assert.equal((await update({ priority: 'High' })).code, 200);
  assert.deepEqual(record.resolutionTarget, estimate('High', record.createdAt));
  assert.equal((await update({ confirmTarget: '2099-01-02' })).code, 200);
  assert.ok(record.targetConfirmedAt);
  assert.equal((await update({ priority: 'Critical' })).code, 200);
  assert.equal(record.resolutionTarget.toISOString(), '2099-01-02T18:29:59.999Z');
  assert.equal((await update({ confirmTarget: '2000-01-01' })).code, 400);
  assert.equal((await update({ status: 'Resolved', confirmTarget: '2099-01-03' })).code, 400);
  assert.equal(record.save.mock.callCount(), 3);
});
