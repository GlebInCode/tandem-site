import { getMeta, setMeta } from './db.js';
import { CAP_TEXT, leadEmail, sendEmail as realEmail, sendTelegram as realTelegram, telegramText } from './notify.js';

// DRY_RUN (local work): print instead of sending. Same call shape as the real senders, so the queue logic is unchanged.
const BAR = '=== DRY_RUN: NOT SENT ';
const sendTelegram = (a, text) => (a.dryRun ? Promise.resolve(console.log(`${BAR}TELEGRAM ===\n${text}\n===`)) : realTelegram(a, text));
const sendEmail = (a, mail) => (a.dryRun ? Promise.resolve(console.log(`${BAR}EMAIL ===\nSubject: ${mail.subject}\n${mail.text}\n===`)) : realEmail(a, mail));

const MIN = 60_000;
const HOUR = 60 * MIN;
const RETRY_DELAYS = [1 * MIN, 5 * MIN, 15 * MIN, 60 * MIN]; // then every hour
const GIVE_UP_AFTER = 24 * HOUR;
const ALERT_AFTER = HOUR;
const TG_CAP = 10; // notices per rolling hour

export function nextDelay(attempts) {
  return RETRY_DELAYS[Math.min(attempts, RETRY_DELAYS.length) - 1] ?? HOUR;
}

function fail(ctx, row, err, now) {
  const attempts = row.attempts + 1;
  const dead = now - row.created_at > GIVE_UP_AFTER;
  ctx.db.prepare('UPDATE outbox SET attempts = ?, next_at = ?, status = ?, last_error = ? WHERE id = ?')
    .run(attempts, now + nextDelay(attempts), dead ? 'dead' : 'pending', String(err?.message || err).slice(0, 200), row.id);
  ctx.log(`outbox id=${row.id} lead=${row.lead_id} ${row.channel} failed attempts=${attempts}${dead ? ' dead' : ''}`);
}

function done(ctx, row, status, now) {
  ctx.db.prepare('UPDATE outbox SET status = ?, attempts = attempts + ?, sent_at = ?, last_error = NULL WHERE id = ?')
    .run(status, status === 'sent' ? 1 : 0, now, row.id);
}

/** Telegram hourly cap: more than 10 notices in 60 min -> one warning, then silence for the hour. */
async function telegramAllowed(ctx, now) {
  const until = Number(getMeta(ctx.db, 'tg_cap_until') || 0);
  if (now < until) return false;
  const sent = ctx.db.prepare("SELECT COUNT(*) AS n FROM outbox WHERE channel = 'telegram' AND status = 'sent' AND sent_at > ?").get(now - HOUR).n;
  if (sent < TG_CAP) return true;
  await sendTelegram({ tg: ctx.config.tg, fetch: ctx.fetch, dryRun: ctx.config.dryRun }, CAP_TEXT); // throws -> retried on the next tick
  setMeta(ctx.db, 'tg_cap_until', now + HOUR);
  ctx.log('telegram cap reached, warning sent');
  return false;
}

async function deliver(ctx, row, now) {
  const lead = ctx.db.prepare('SELECT * FROM leads WHERE id = ?').get(row.lead_id);
  if (row.channel === 'telegram') {
    if (!ctx.config.tg) return done(ctx, row, 'skipped', now);
    if (!(await telegramAllowed(ctx, now))) return done(ctx, row, 'skipped', now);
    await sendTelegram({ tg: ctx.config.tg, fetch: ctx.fetch, dryRun: ctx.config.dryRun }, telegramText(lead));
  } else {
    if (!ctx.config.smtp) return done(ctx, row, 'skipped', now);
    await sendEmail({ smtp: ctx.config.smtp, mailer: ctx.config.dryRun ? null : ctx.mailer(), dryRun: ctx.config.dryRun }, leadEmail(lead));
  }
  done(ctx, row, 'sent', now);
  ctx.log(`outbox id=${row.id} lead=${row.lead_id} ${row.channel} sent`);
}

/** Sends due rows. Never throws. */
export async function processOutbox(ctx, now = ctx.now()) {
  const rows = ctx.db.prepare("SELECT * FROM outbox WHERE status = 'pending' AND next_at <= ? ORDER BY id LIMIT 20").all(now);
  for (const row of rows) {
    try {
      await deliver(ctx, row, now);
    } catch (err) {
      fail(ctx, row, err, now);
    }
  }
  await checkStuck(ctx, now);
}

/** After 1 h of failing rows: one alert email (and Telegram, if it works). Re-armed when the queue clears. */
export async function checkStuck(ctx, now = ctx.now()) {
  const stuck = ctx.db.prepare("SELECT COUNT(*) AS n, MIN(created_at) AS oldest FROM outbox WHERE status = 'pending' AND created_at < ?").get(now - ALERT_AFTER);
  if (!stuck.n) {
    setMeta(ctx.db, 'alert_sent_at', null);
    return;
  }
  if (getMeta(ctx.db, 'alert_sent_at')) return;
  const errors = ctx.db.prepare("SELECT channel, last_error FROM outbox WHERE status = 'pending' AND created_at < ? GROUP BY channel").all(now - ALERT_AFTER);
  const text = `Уведомления о заявках не уходят: ${stuck.n} в очереди дольше часа.\n`
    + errors.map((e) => `${e.channel}: ${e.last_error || 'ошибка'}`).join('\n')
    + '\nЗаявки сохранены, проверьте сервер: npm run leads.';
  let ok = false;
  if (ctx.config.smtp) {
    try { await sendEmail({ smtp: ctx.config.smtp, mailer: ctx.config.dryRun ? null : ctx.mailer(), dryRun: ctx.config.dryRun }, { subject: 'Уведомления о заявках не уходят', text, html: `<pre>${text}</pre>` }); ok = true; } catch { /* email is the broken one */ }
  }
  if (ctx.config.tg) {
    try { await sendTelegram({ tg: ctx.config.tg, fetch: ctx.fetch, dryRun: ctx.config.dryRun }, 'Уведомления о заявках не уходят, проверьте сервер'); ok = true; } catch { /* ignore */ }
  }
  if (ok) {
    setMeta(ctx.db, 'alert_sent_at', now);
    ctx.log(`alert sent, stuck=${stuck.n}`);
  }
}

export function health(ctx, now = ctx.now()) {
  const r = ctx.db.prepare("SELECT COUNT(*) AS n, MIN(created_at) AS oldest FROM outbox WHERE status = 'pending'").get();
  return { ok: true, outboxPending: r.n, outboxOldestAgeSec: r.oldest ? Math.round((now - r.oldest) / 1000) : 0 };
}
