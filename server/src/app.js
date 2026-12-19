import { Hono } from 'hono';
import { getConnInfo } from '@hono/node-server/conninfo';
import { transaction } from './db.js';
import { checkCaptcha } from './captcha.js';
import { health } from './outbox.js';
import { MAX_BODY, validateLead } from './validate.js';

const DAY = 24 * 60 * 60 * 1000;

async function readBody(req, max) {
  if (Number(req.headers.get('content-length')) > max) return null;
  const reader = req.body?.getReader();
  if (!reader) return '';
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > max) { await reader.cancel(); return null; }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString('utf8');
}

// Caddy is the only client of this listener (127.0.0.1) and appends the real address to X-Forwarded-For.
function clientIp(c) {
  const xff = c.req.header('x-forwarded-for');
  if (xff) return xff.split(',').pop().trim();
  try { return getConnInfo(c).remote.address || 'unknown'; } catch { return 'unknown'; }
}

export function createApp(ctx) {
  const app = new Hono();

  app.get('/api/health', (c) => c.json(health(ctx)));

  app.post('/api/lead', async (c) => {
    const { config, db, log } = ctx;
    const now = ctx.now();
    // A rejected bot gets 200 {ok} without id; nothing is stored and nothing says what failed.
    const botOk = (why) => { log(`lead rejected reason=${why}`); return c.json({ ok: true }); };

    // 1. body <= 10 KB, JSON, Origin allowed
    const origin = c.req.header('origin');
    if (!origin || !config.allowedOrigins.includes(origin)) return c.json({ error: 'origin' }, 400);
    const raw = await readBody(c.req.raw, MAX_BODY);
    if (raw === null) return c.json({ error: 'body' }, 400);
    let body;
    try { body = JSON.parse(raw); } catch { return c.json({ error: 'body' }, 400); }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return c.json({ error: 'body' }, 400);

    // 2. honeypot empty, form filled for >= 3 s
    if (body.hp !== undefined && body.hp !== null && body.hp !== '') return botOk('honeypot');
    if (typeof body.t !== 'number' || !(body.t >= config.limits.minfill)) return botOk('too_fast');

    // 3 + 4. consent, field formats
    const checked = validateLead(body);
    if (checked.error) return c.json({ error: checked.error }, 400);
    const lead = checked.value;

    // 5. limits: per IP (memory only), per phone (repeat within 24 h)
    const ip = clientIp(c);
    if (!ctx.limiter.allow(ip, now)) return c.json({ error: 'rate' }, 429);
    const marks = [];
    let repeatOf = null;
    if (lead.phone) {
      // A lead and an order from one phone are the same customer (launch plan: same phone = «повтор»); reviews count apart.
      const kinds = lead.form === 'review' ? ['review', 'review'] : ['lead', 'order'];
      const prev = db.prepare('SELECT id FROM leads WHERE phone = ? AND form IN (?, ?) AND created_at > ? ORDER BY id LIMIT 1')
        .get(lead.phone, ...kinds, now - DAY);
      if (prev) { marks.push('repeat'); repeatOf = prev.id; }
    }

    // 6. SmartCaptcha (server-side); Yandex unreachable -> accept, mark
    if (config.captchaOn) {
      const verdict = await checkCaptcha({ key: config.captchaKey, token: body.captchaToken, ip, fetch: ctx.fetch });
      if (verdict === 'failed') return botOk('captcha');
      if (verdict === 'unchecked') marks.push('captcha_unchecked');
      if (verdict === 'missing') marks.push('captcha_missing'); // D-190: never lost silently, but no Telegram
    }

    // 7. links in free text -> stored, email only
    if (checked.suspect) marks.push('suspect');

    // Save first (lead + outbox in one transaction), notify second (the worker).
    const channels = [];
    if (config.tg && !marks.some((m) => m === 'repeat' || m === 'suspect' || m === 'captcha_missing')) channels.push('telegram');
    if (config.smtp) channels.push('email');
    const u = lead.utm;
    const id = transaction(db, () => {
      const res = db.prepare(`INSERT INTO leads (created_at, form, phone, name, service, position, comment,
          rating, place, review_text, publish_consent, page,
          utm_source, utm_medium, utm_campaign, utm_term, utm_content, yclid, ym_client_id,
          consent_version, consent_at, marks, repeat_of)
        VALUES (?,?,?,?,?,?,?, ?,?,?,?,?, ?,?,?,?,?,?,?, ?,?,?,?)`).run(
        now, lead.form, lead.phone, lead.name || null, lead.service || null, lead.position || null, lead.comment || null,
        lead.rating, lead.place || null, lead.reviewText || null, lead.publishConsent === null ? null : Number(lead.publishConsent), lead.page || null,
        u.source || null, u.medium || null, u.campaign || null, u.term || null, u.content || null, lead.yclid || null, lead.ymClientId || null,
        lead.consentVersion, now, marks.join(','), repeatOf);
      const leadId = Number(res.lastInsertRowid);
      for (const ch of channels) {
        db.prepare('INSERT INTO outbox (lead_id, channel, next_at, created_at) VALUES (?,?,?,?)').run(leadId, ch, now, now);
      }
      return leadId;
    });
    log(`lead id=${id} form=${lead.form}${marks.length ? ` marks=${marks.join(',')}` : ''} stored`);
    return c.json({ ok: true, id });
  });

  app.onError((err, c) => {
    ctx.log(`error ${err.name} ${err.code || ''}`.trim()); // never the message: it may echo user input
    return c.json({ error: 'server' }, 500);
  });
  app.notFound((c) => c.json({ error: 'not_found' }, 404));
  return app;
}
