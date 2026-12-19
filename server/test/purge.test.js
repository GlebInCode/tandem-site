import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, lead } from './helpers.js';
import { purgeOld } from '../src/purge.js';

const DAY = 24 * 60 * 60 * 1000;

test('purge: leads older than 365 days go (with their outbox rows), newer stay, log has only the count', async () => {
  const w = makeWorld({ LIMITS: 'ip10min=100,ipday=100' });
  const t0 = w.clock;
  await w.post(lead({ name: 'Старый Клиент' }));
  w.clock = t0 + 100 * DAY;
  await w.post(lead());
  w.clock = t0 + 366 * DAY; // the first is 366 days old, the second 266
  assert.equal(purgeOld(w.ctx, w.clock), 1);
  assert.deepEqual(w.db.prepare('SELECT id FROM leads').all().map((r) => r.id), [2]);
  assert.equal(w.db.prepare('SELECT COUNT(*) AS n FROM outbox WHERE lead_id = 1').get().n, 0);
  assert.ok(w.logs.includes('purge removed=1'));
  assert.ok(!w.logs.join('\n').includes('Старый'));
  // exactly 365 days old is kept
  w.clock = t0 + 100 * DAY + 365 * DAY;
  assert.equal(purgeOld(w.ctx, w.clock), 0);
  // ids are not reused after a purge
  w.clock = t0 + 500 * DAY;
  purgeOld(w.ctx, w.clock);
  const r = await w.post(lead());
  assert.equal((await r.json()).id, 3);
});
