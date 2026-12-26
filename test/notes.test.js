import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { openDb } from '../server/db.js';

const dir = new URL('../server/migrations/', import.meta.url);
const run = (db, file) => db.exec(readFileSync(new URL(file, dir), 'utf8'));

test('notes written before the content column keep their text', () => {
  const db = openDb(':memory:');
  const [init, notes, ...later] = readdirSync(dir).sort();
  run(db, init);
  run(db, notes);
  db.exec(`
    INSERT INTO users (id, name, email, role, team) VALUES (1, 'U', 'u@test.example', 'admin', 'sales');
    INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@mail.example', 'Hi');
    INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Call back Monday');
  `);
  later.forEach((file) => run(db, file));

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Call back Monday');
});