import { serve } from '@hono/node-server';
import { loadConfig } from './config.js';
import { openDb } from './db.js';
import { createContext } from './context.js';
import { createApp } from './app.js';
import { processOutbox } from './outbox.js';
import { purgeOld } from './purge.js';

const config = loadConfig();
const db = openDb(config.dbPath);
const ctx = createContext(config, db);

if (config.dryRun) ctx.log('DRY_RUN is on: Telegram and email are printed here, nothing is sent');
if (!config.allowedOrigins.length) ctx.log('warning: ALLOWED_ORIGINS is empty, every lead will be rejected');
if (!config.tg) ctx.log('warning: Telegram is off (TG_TOKEN / TG_CHAT_ID missing)');
if (!config.smtp) ctx.log('warning: email is off (SMTP_HOST / MAIL_TO missing)');
if (!config.captchaOn) ctx.log('warning: CAPTCHA_ON is not true, captcha check is off');
if (config.captchaOn && !config.captchaKey) ctx.log('warning: CAPTCHA_ON without CAPTCHA_SERVER_KEY, every lead will be marked captcha_unchecked or rejected');

const server = serve({ fetch: createApp(ctx).fetch, hostname: config.host, port: config.port }, (info) => {
  ctx.log(`lead server listening on ${info.address}:${info.port}`);
});

let busy = false;
const worker = setInterval(async () => {
  if (busy) return;
  busy = true;
  try { await processOutbox(ctx); } catch (err) { ctx.log(`worker error ${err.name}`); } finally { busy = false; }
}, config.dryRun ? 2_000 : 30_000);

const purge = () => { try { purgeOld(ctx); } catch (err) { ctx.log(`purge error ${err.name}`); } };
purge();
const purger = setInterval(purge, 24 * 60 * 60 * 1000);

function shutdown() {
  clearInterval(worker);
  clearInterval(purger);
  server.close(() => { db.close(); process.exit(0); });
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
