import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openDb, migrate } from '../server/db.js';
import { createApp } from '../server/app.js';

test('leads today is the same on every copy of the API', async () => {
  const db = openDb(':memory:');
  migrate(db);
  const a = createApp({ db }).listen(0);
  const b = createApp({ db }).listen(0);
  const url = (s, path) => `http://127.0.0.1:${s.address().port}${path}`;

  await fetch(url(a, '/api/leads'), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'a@mail.example', message: 'Hi' }),
  });
  const stats = await (await fetch(url(b, '/api/stats'))).json();
  a.close();
  b.close();

  assert.equal(stats.leadsToday, 1);
});