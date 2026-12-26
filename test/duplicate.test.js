import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice saves one lead and sends one thank-you', async () => {
  const t = await startTestServer();
  const send = () =>
    t.request('/api/leads', {
      method: 'POST',
      body: { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'same-id' },
    });

  const [first, second] = await Promise.all([send(), send()]);
  const leads = t.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n;
  const emails = t.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n;
  await t.close();

  assert.equal(leads, 1);
  assert.equal(emails, 1);
  assert.equal(second.body.id, first.body.id);
});
