import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('a sales manager cannot list, open or add notes to accounts leads', async () => {
  const t = await startTestServer();
  addUser(t.db, { id: 2, role: 'manager', team: 'sales' });
  const { lastInsertRowid } = t.db
    .prepare("INSERT INTO leads (name, email, message, team) VALUES ('A', 'a@mail.example', 'Hi', 'accounts')")
    .run();
  const path = `/api/leads/${lastInsertRowid}`;

  const list = await t.request('/api/leads', { userId: 2 });
  const detail = await t.request(path, { userId: 2 });
  const note = await t.request(`${path}/notes`, { method: 'POST', userId: 2, body: { text: 'x' } });
  await t.close();

  assert.equal(list.body.length, 0);
  assert.equal(detail.status, 404);
  assert.equal(note.status, 404);
});