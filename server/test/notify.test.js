import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeWorld, lead } from './helpers.js';
import { processOutbox, nextDelay } from '../src/outbox.js';
import { telegramText, leadEmail, CAP_TEXT } from '../src/notify.js';

const MIN = 60_000;
const HOUR = 60 * MIN;
const row = (w, id = 1) => w.db.prepare('SELECT * FROM leads WHERE id = ?').get(id);

test('Telegram text: exact format, no personal data, no phone digits', async () => {
  const w = makeWorld();
  const phone = '+7 985 447-41-00';
  await w.post(lead({ phone, name: 'Иван Петров', comment: 'Ленина 5, кв 12, звоните 89990001122', position: 'ул. Мира 3', service: 'Вывоз снега' }));
  assert.equal(telegramText(row(w)), 'Новая заявка №1 · Вывоз снега · 14:32');
  await processOutbox(w.ctx, w.clock);
  assert.deepEqual(w.tgSent, ['Новая заявка №1 · Вывоз снега · 14:32']);
  const t = w.tgSent[0];
  for (const bad of ['9854474100', '4474100', '447', '985', '+7', 'Иван', 'Петров', 'Ленина', 'Мира', '89990001122']) {
    assert.ok(!t.includes(bad), `Telegram text leaked ${bad}`);
  }
});

test('Telegram text: a service holding digits or an address is dropped, not sent', () => {
  const base = { id: 3, created_at: Date.UTC(2026, 11, 19, 11, 32), form: 'lead', phone: '+79854474100' };
  assert.equal(telegramText({ ...base, service: '89854474100' }), 'Новая заявка №3 · 14:32');
  assert.equal(telegramText({ ...base, service: 'ул. Мира 3' }), 'Новая заявка №3 · 14:32');
  assert.equal(telegramText({ ...base, service: null }), 'Новая заявка №3 · 14:32');
  // D-190: plain words that are not one of our services are dropped too
  assert.equal(telegramText({ ...base, service: 'Доставка материалов' }), 'Новая заявка №3 · 14:32');
  assert.equal(telegramText({ ...base, service: 'Иван Петров' }), 'Новая заявка №3 · 14:32');
  assert.equal(telegramText({ ...base, service: 'Вывоз снега' }), 'Новая заявка №3 · Вывоз снега · 14:32');
  assert.equal(telegramText({ ...base, form: 'review', service: 'Вывоз снега' }), 'Новая заявка №3 · Вывоз снега · 14:32 · отзыв');
});

test('email: full lead, subject with +7 985 …, Moscow time, marks', async () => {
  const w = makeWorld();
  await w.post(lead({ phone: '+7 985 447-41-00', name: 'Иван', comment: 'Химки, ул. Мира 3', service: 'Вывоз снега' }));
  const mail = leadEmail(row(w));
  assert.equal(mail.subject, 'Заявка №1 — Вывоз снега — +7 985 …');
  for (const s of ['+7 985 447-41-00', 'Иван', 'Химки, ул. Мира 3', '/vyvoz-snega/', 'yandex', '19.12.2026, 14:32', '2026-12']) {
    assert.ok(mail.text.includes(s), s);
  }
  assert.ok(mail.html.includes('<table'));
  const suspect = leadEmail({ ...row(w), marks: 'suspect,captcha_unchecked' });
  assert.match(suspect.text, /Отметки: подозрительно: ссылка в тексте; без проверки капчей/);
  const missing = leadEmail({ ...row(w), marks: 'captcha_missing' });
  assert.match(missing.text, /Отметки: без токена капчи/);
});

test('email: html escapes user text', async () => {
  const w = makeWorld();
  await w.post(lead({ comment: '<script>alert(1)</script>' }));
  const mail = leadEmail(row(w));
  assert.ok(!mail.html.includes('<script>'));
  assert.ok(mail.html.includes('&lt;script&gt;'));
});

test('worker: sends both channels once and marks rows sent', async () => {
  const w = makeWorld();
  await w.post(lead());
  await processOutbox(w.ctx, w.clock);
  await processOutbox(w.ctx, w.clock + 5 * MIN);
  assert.equal(w.tgSent.length, 1);
  assert.equal(w.mails.length, 1);
  assert.deepEqual(w.db.prepare('SELECT status FROM outbox').all().map((r) => r.status), ['sent', 'sent']);
  assert.equal(w.mails[0].to, 'owner@example.test');
  assert.equal(w.mails[0].from, 'box@example.test');
});

test('retry schedule: 1, 5, 15, 60 min, then hourly', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 30].map(nextDelay), [1 * MIN, 5 * MIN, 15 * MIN, HOUR, HOUR, HOUR, HOUR]);
});

test('Telegram failing: retried on schedule, the email still goes, Telegram arrives after unblock', async () => {
  const w = makeWorld();
  w.tgFail = true;
  await w.post(lead());
  const t0 = w.clock;
  await processOutbox(w.ctx, t0);
  assert.equal(w.mails.length, 1, 'email is independent of Telegram');
  const tg = () => w.db.prepare("SELECT * FROM outbox WHERE channel = 'telegram'").get();
  assert.equal(tg().attempts, 1);
  assert.equal(tg().next_at, t0 + 1 * MIN);
  await processOutbox(w.ctx, t0 + 30_000); // not due yet
  assert.equal(tg().attempts, 1);
  await processOutbox(w.ctx, t0 + 1 * MIN);
  assert.equal(tg().next_at, t0 + 1 * MIN + 5 * MIN);
  await processOutbox(w.ctx, t0 + 6 * MIN);
  assert.equal(tg().next_at, t0 + 6 * MIN + 15 * MIN);
  w.tgFail = false;
  await processOutbox(w.ctx, t0 + 21 * MIN);
  assert.equal(tg().status, 'sent');
  assert.equal(w.tgSent.length, 1);
});

test('SMTP failing: retried, lead stays in DB, mail goes out after recovery', async () => {
  const w = makeWorld();
  w.mailFail = true;
  await w.post(lead());
  await processOutbox(w.ctx, w.clock);
  const em = () => w.db.prepare("SELECT * FROM outbox WHERE channel = 'email'").get();
  assert.equal(em().status, 'pending');
  assert.equal(em().attempts, 1);
  assert.match(em().last_error, /smtp down/);
  assert.equal(w.count(), 1);
  w.mailFail = false;
  await processOutbox(w.ctx, w.clock + 1 * MIN);
  assert.equal(em().status, 'sent');
  assert.equal(w.mails.length, 1);
});

test('after 24 h of failing a row is given up (dead)', async () => {
  const w = makeWorld();
  w.mailFail = true;
  await w.post(lead());
  await processOutbox(w.ctx, w.clock + 25 * HOUR);
  assert.equal(w.db.prepare("SELECT status FROM outbox WHERE channel = 'email'").get().status, 'dead');
});

test('alert after 1 h of failure: email + Telegram when it works, only once', async () => {
  const w = makeWorld();
  w.mailFail = true; // email is the broken one, Telegram works
  await w.post(lead());
  const t0 = w.clock;
  await processOutbox(w.ctx, t0);
  await processOutbox(w.ctx, t0 + 30 * MIN);
  assert.equal(w.tgSent.length, 1, 'no alert before 1 h');
  w.clock = t0 + 61 * MIN;
  await processOutbox(w.ctx, t0 + 61 * MIN);
  const alerts = w.tgSent.filter((t) => t.includes('не уходят'));
  assert.equal(alerts.length, 1);
  await processOutbox(w.ctx, t0 + 122 * MIN);
  assert.equal(w.tgSent.filter((t) => t.includes('не уходят')).length, 1, 'once per incident');
  // recovery re-arms the alert
  w.mailFail = false;
  await processOutbox(w.ctx, t0 + 183 * MIN);
  assert.equal(w.db.prepare("SELECT value FROM meta WHERE key = 'alert_sent_at'").get(), undefined);
});

test('alert email goes out when Telegram is the broken one', async () => {
  const w = makeWorld();
  w.tgFail = true;
  await w.post(lead());
  const t0 = w.clock;
  await processOutbox(w.ctx, t0);
  await processOutbox(w.ctx, t0 + 61 * MIN);
  const alert = w.mails.find((m) => /не уходят/.test(m.subject));
  assert.ok(alert);
  assert.match(alert.text, /telegram/);
});

test('Telegram hourly cap: after 10 notices one warning, then silence for the hour, email continues', async () => {
  const w = makeWorld({ LIMITS: 'ip10min=100,ipday=100' });
  for (let i = 0; i < 13; i++) {
    await w.post(lead());
    await processOutbox(w.ctx, w.clock);
    w.clock += 2 * MIN; // 13 leads in 26 min
  }
  const notices = w.tgSent.filter((t) => t.startsWith('Новая заявка'));
  assert.equal(notices.length, 10);
  assert.equal(w.tgSent.filter((t) => t === CAP_TEXT).length, 1);
  assert.equal(w.mails.filter((m) => /^Заявка №/.test(m.subject)).length, 13, 'email never capped');
  // within the silent hour nothing more; after it, notices resume
  w.clock += 61 * MIN;
  await w.post(lead());
  await processOutbox(w.ctx, w.clock);
  assert.equal(w.tgSent.filter((t) => t.startsWith('Новая заявка')).length, 11);
});

test('Telegram off / SMTP off in config: no rows for that channel', async () => {
  const w = makeWorld({ TG_TOKEN: '', SMTP_HOST: '' });
  await w.post(lead());
  assert.equal(w.count('outbox'), 0);
  assert.equal(w.count(), 1);
});

test('DRY_RUN: notifications are printed, nothing reaches Telegram or SMTP', async () => {
  const w = makeWorld({ DRY_RUN: 'true', TG_TOKEN: '', SMTP_HOST: '' });
  await w.post(lead());
  const printed = [];
  const orig = console.log;
  console.log = (...a) => printed.push(a.join(' '));
  try { await processOutbox(w.ctx, w.clock); } finally { console.log = orig; }
  assert.equal(w.tgSent.length, 0);
  assert.equal(w.mails.length, 0);
  assert.ok(printed.some((x) => x.includes('DRY_RUN: NOT SENT TELEGRAM') && x.includes('Новая заявка №1')));
  assert.ok(printed.some((x) => x.includes('DRY_RUN: NOT SENT EMAIL') && x.includes('Заявка №1')));
  assert.equal(w.db.prepare("SELECT COUNT(*) AS n FROM outbox WHERE status = 'sent'").get().n, 2);
});
