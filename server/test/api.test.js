import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, lead, ORIGIN } from './helpers.js';
import { processOutbox } from '../src/outbox.js';

const json = (r) => r.json();

test('health: 200, outbox age, no personal data', async () => {
  const w = makeWorld();
  const res = await w.app.request('/api/health');
  assert.equal(res.status, 200);
  assert.deepEqual(await json(res), { ok: true, outboxPending: 0, outboxOldestAgeSec: 0 });
});

test('check 1: bad Origin, missing Origin, big body, not JSON', async () => {
  const w = makeWorld();
  assert.equal((await w.post(lead(), { origin: 'https://evil.example' })).status, 400);
  assert.equal((await w.post(lead(), { origin: null })).status, 400);
  assert.equal((await w.post(null, { raw: JSON.stringify({ ...lead(), comment: 'x'.repeat(11_000) }) })).status, 400);
  assert.equal((await w.post(null, { raw: '{nope' })).status, 400);
  assert.equal((await w.post(null, { raw: '[1]' })).status, 400);
  assert.equal(w.count(), 0);
  assert.equal((await w.post(lead(), { origin: 'http://localhost:4321' })).status, 200);
});

test('check 2: honeypot and fast submit give 200 {ok} without id, nothing stored', async () => {
  const w = makeWorld();
  for (const bad of [{ hp: 'http://spam' }, { t: 1000 }, { t: 2999 }, { t: undefined }, { t: '5000' }]) {
    const res = await w.post(lead(bad));
    assert.equal(res.status, 200);
    assert.deepEqual(await json(res), { ok: true });
  }
  assert.equal(w.count(), 0);
  assert.equal(w.count('outbox'), 0);
  const ok = await w.post(lead({ t: 3000 }));
  assert.equal((await json(ok)).id, 1);
});

test('check 3: consent must be true', async () => {
  const w = makeWorld();
  const res = await w.post(lead({ consent: false }));
  assert.equal(res.status, 400);
  assert.deepEqual(await json(res), { error: 'consent' });
  assert.equal(w.count(), 0);
});

test('check 4: field formats give 400 with the field name', async () => {
  const w = makeWorld();
  const cases = [[{ phone: '1234567890' }, 'phone'], [{ phone: '+7 999 999 99 99' }, 'phone'], [{ name: 'я'.repeat(81) }, 'name'],
    [{ comment: 'я'.repeat(1001) }, 'comment'], [{ form: 'x' }, 'form']];
  for (const [over, field] of cases) {
    const res = await w.post(lead(over));
    assert.equal(res.status, 400);
    assert.deepEqual(await json(res), { error: field });
  }
  assert.equal(w.count(), 0);
});

test('check 5: per IP 3 per 10 min, then 429; window slides', async () => {
  const w = makeWorld();
  for (let i = 0; i < 3; i++) assert.equal((await w.post(lead())).status, 200);
  assert.equal((await w.post(lead())).status, 429);
  assert.equal((await w.post(lead(), { ip: '9.9.9.9' })).status, 200); // another IP is fine
  w.clock += 11 * 60 * 1000;
  assert.equal((await w.post(lead())).status, 200);
});

test('check 5: per IP 10 per day', async () => {
  const w = makeWorld();
  for (let i = 0; i < 10; i++) {
    assert.equal((await w.post(lead())).status, 200, `lead ${i}`);
    w.clock += 11 * 60 * 1000; // spread out: only the daily cap can trip
  }
  assert.equal((await w.post(lead())).status, 429);
  w.clock += 24 * 60 * 60 * 1000;
  assert.equal((await w.post(lead())).status, 200);
});

test('check 5: the IP is never stored in the database', async () => {
  const w = makeWorld();
  await w.post(lead(), { ip: '203.0.113.77' });
  const dump = JSON.stringify(w.db.prepare('SELECT * FROM leads').all()) + JSON.stringify(w.db.prepare('SELECT * FROM outbox').all());
  assert.ok(!dump.includes('203.0.113.77'));
  assert.ok(!w.logs.join('\n').includes('203.0.113.77'));
  const cols = w.db.prepare('PRAGMA table_info(leads)').all().map((c) => c.name);
  assert.ok(!cols.some((c) => /ip|agent/i.test(c)), cols.join());
});

test('check 5: same phone within 24 h is stored as repeat, no Telegram row, email says repeat', async () => {
  const w = makeWorld();
  const first = await json(await w.post(lead({ phone: '+7 985 111-22-33' })));
  w.clock += 60 * 60 * 1000;
  const second = await json(await w.post(lead({ phone: '8 (985) 111-22-33' })));
  assert.equal(second.id, first.id + 1);
  const row = w.db.prepare('SELECT marks, repeat_of FROM leads WHERE id = ?').get(second.id);
  assert.deepEqual({ ...row }, { marks: 'repeat', repeat_of: first.id });
  const channels = w.db.prepare('SELECT channel FROM outbox WHERE lead_id = ?').all(second.id).map((r) => r.channel);
  assert.deepEqual(channels, ['email']);
  await processOutbox(w.ctx, w.clock);
  const mail = w.mails.find((m) => m.subject.includes(`№${second.id}`));
  assert.match(mail.subject, new RegExp(`повтор заявки №${first.id}`));
  assert.match(mail.text, /Отметки: повтор заявки/);
  // an order from the same phone is a repeat too; a review is not
  const order = await json(await w.post(lead({ form: 'order', phone: '+79851112233' })));
  assert.equal(w.db.prepare('SELECT repeat_of FROM leads WHERE id = ?').get(order.id).repeat_of, first.id);
  const review = await json(await w.post(lead({ form: 'review', phone: '+79851112233', rating: 5, text: 'Хорошо' }), { ip: '5.6.7.8' }));
  assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = ?').get(review.id).marks, '');
  // after 24 h it is a new lead again
  w.clock += 25 * 60 * 60 * 1000;
  const third = await json(await w.post(lead({ phone: '8 (985) 111-22-33' })));
  assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = ?').get(third.id).marks, '');
});

test('check 6: captcha on, ok / failed / missing token / Yandex unreachable', async () => {
  const w = makeWorld({ CAPTCHA_ON: 'true' });
  assert.equal((await json(await w.post(lead()))).id, 1);
  assert.match(w.captchaCalls[0], /secret=srv-key/);
  assert.match(w.captchaCalls[0], /token=tok/);
  assert.match(w.captchaCalls[0], /ip=1\.2\.3\.4/);
  assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = 1').get().marks, '');

  w.captchaMode = 'failed';
  assert.deepEqual(await json(await w.post(lead())), { ok: true }); // silent reject
  assert.equal(w.count(), 1);

  for (const mode of ['down', 'http500', 'nohost']) {
    w.captchaMode = mode;
    w.clock += 11 * 60 * 1000;
    const r = await json(await w.post(lead()));
    assert.ok(r.id, mode);
    assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = ?').get(r.id).marks, 'captcha_unchecked', mode);
  }
});

test('check 6 (D-190): no captcha token is stored as captcha_missing, email only; a bad token stays a bot reject', async () => {
  const w = makeWorld({ CAPTCHA_ON: 'true' });
  for (const missing of [undefined, '', null]) {
    w.clock += 11 * 60 * 1000;
    const r = await json(await w.post(lead({ captchaToken: missing })));
    assert.ok(r.id, `token ${missing}`);
    assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = ?').get(r.id).marks, 'captcha_missing');
    const ch = w.db.prepare('SELECT channel FROM outbox WHERE lead_id = ?').all(r.id).map((x) => x.channel);
    assert.deepEqual(ch, ['email']);
  }
  assert.equal(w.captchaCalls.length, 0); // nothing to validate
  w.captchaMode = 'failed';
  w.clock += 11 * 60 * 1000;
  assert.deepEqual(await json(await w.post(lead({ captchaToken: 'bad' }))), { ok: true });
  assert.equal(w.count(), 3);
});

test('check 6: CAPTCHA_ON=false never calls Yandex', async () => {
  const w = makeWorld({ CAPTCHA_ON: 'false' });
  await w.post(lead({ captchaToken: undefined }));
  assert.equal(w.captchaCalls.length, 0);
  assert.equal(w.count(), 1);
});

test('check 7: link in comment is stored, marked suspect, email only', async () => {
  const w = makeWorld();
  const r = await json(await w.post(lead({ comment: 'пишите на www.spam.ru' })));
  assert.ok(r.id);
  assert.equal(w.db.prepare('SELECT marks FROM leads WHERE id = ?').get(r.id).marks, 'suspect');
  assert.deepEqual(w.db.prepare('SELECT channel FROM outbox WHERE lead_id = ?').all(r.id).map((x) => x.channel), ['email']);
});

test('accepted lead: row + both outbox rows, order and utm stored', async () => {
  const w = makeWorld();
  const res = await w.post(lead({ form: 'order', position: 'Песок карьерный', comment: 'Химки' }));
  assert.deepEqual(await json(res), { ok: true, id: 1 });
  const row = w.db.prepare('SELECT * FROM leads WHERE id = 1').get();
  assert.equal(row.form, 'order');
  assert.equal(row.position, 'Песок карьерный');
  assert.equal(row.utm_source, 'yandex');
  assert.equal(row.utm_term, 'вывоз снега');
  assert.equal(row.yclid, '123');
  assert.equal(row.consent_version, '2026-12');
  assert.deepEqual(w.db.prepare('SELECT channel, status FROM outbox ORDER BY id').all().map((r) => `${r.channel}:${r.status}`), ['telegram:pending', 'email:pending']);
});

test('review: stored with rating and publish consent, email subject "Отзыв №N — оценка R"', async () => {
  const w = makeWorld();
  const res = await w.post(lead({ form: 'review', phone: undefined, rating: 5, text: 'Всё отлично', place: 'Химки', publishConsent: true }));
  assert.equal(res.status, 200);
  const row = w.db.prepare('SELECT * FROM leads WHERE id = 1').get();
  assert.equal(row.rating, 5);
  assert.equal(row.publish_consent, 1);
  assert.equal(row.phone, null);
  await processOutbox(w.ctx, w.clock);
  assert.equal(w.mails[0].subject, 'Отзыв №1 — оценка 5');
  assert.equal(w.tgSent[0], 'Новая заявка №1 · Вывоз снега · 14:32 · отзыв');
});

test('logs never contain phone or name', async () => {
  const w = makeWorld();
  await w.post(lead({ phone: '+7 985 447-41-00', name: 'Секретный Иван' }));
  w.tgFail = true;
  await processOutbox(w.ctx, w.clock);
  const log = w.logs.join('\n');
  assert.ok(log.length > 0);
  assert.ok(!/447|4474100|Секретный|Иван/.test(log), log);
  assert.ok(!log.includes('tg-secret-token'));
});

test('unexpected error: 500 {error: server}, no message in the log', async () => {
  const w = makeWorld();
  w.db.exec('DROP TABLE outbox');
  const res = await w.post(lead({ phone: '+7 985 777-12-34', name: 'Пётр' }));
  assert.equal(res.status, 500);
  assert.equal(w.count(), 0, 'transaction rolled back');
  assert.ok(!w.logs.join('\n').includes('Пётр'));
});

test('origin constant is what the tests assume', () => assert.equal(ORIGIN, 'https://tandemstroymsk.ru'));
