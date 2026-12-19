import { loadConfig } from '../src/config.js';
import { openDb } from '../src/db.js';
import { createContext } from '../src/context.js';
import { createApp } from '../src/app.js';

export const ORIGIN = 'https://tandemstroymsk.ru';
export const PHONE = '+7 (985) 447-41-00';

export const baseEnv = {
  DB_PATH: ':memory:',
  ALLOWED_ORIGINS: `${ORIGIN},http://localhost:4321`,
  TG_TOKEN: 'tg-secret-token', TG_CHAT_ID: '42',
  SMTP_HOST: 'smtp.example.test', SMTP_PORT: '465', SMTP_USER: 'box@example.test', SMTP_PASS: 'pw', MAIL_TO: 'owner@example.test',
  CAPTCHA_ON: 'false', CAPTCHA_SERVER_KEY: 'srv-key',
};

/** Mock world: records every Telegram / captcha call and mail; failure switches per service. */
export function makeWorld(env = {}) {
  const world = {
    clock: Date.UTC(2026, 11, 19, 11, 32, 0), // 14:32 Moscow
    tgSent: [], mails: [], captchaCalls: [], logs: [],
    tgFail: false, mailFail: false, captchaMode: 'ok', // ok | failed | down | http500 | nohost
  };
  const fetch = async (url, init) => {
    url = String(url);
    if (url.startsWith('https://api.telegram.org/')) {
      if (world.tgFail) return new Response(JSON.stringify({ ok: false, description: 'blocked' }), { status: 502 });
      world.tgSent.push(JSON.parse(init.body).text);
      return new Response(JSON.stringify({ ok: true }), { status: 200 });
    }
    if (url.includes('smartcaptcha')) {
      world.captchaCalls.push(String(init.body));
      if (world.captchaMode === 'down') throw new Error('network down');
      if (world.captchaMode === 'http500') return new Response('x', { status: 500 });
      if (world.captchaMode === 'failed') return Response.json({ status: 'failed', message: '' });
      if (world.captchaMode === 'nohost') return Response.json({ status: 'ok', message: '', host: '' });
      return Response.json({ status: 'ok', message: '', host: 'tandemstroymsk.ru' });
    }
    throw new Error(`unexpected fetch ${url}`);
  };
  const mailer = {
    async sendMail(m) {
      if (world.mailFail) throw new Error('smtp down');
      world.mails.push(m);
    },
  };
  const config = loadConfig({ ...baseEnv, ...env });
  const db = openDb(config.dbPath);
  const ctx = createContext(config, db, { fetch, mailer, now: () => world.clock, log: (m) => world.logs.push(m) });
  const app = createApp(ctx);
  world.ctx = ctx;
  world.db = db;
  world.post = (body, { origin = ORIGIN, ip = '1.2.3.4', raw } = {}) => app.request('/api/lead', {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}), 'x-forwarded-for': ip },
    body: raw ?? JSON.stringify(body),
  });
  world.app = app;
  world.count = (table = 'leads') => db.prepare(`SELECT COUNT(*) AS n FROM ${table}`).get().n;
  return world;
}

let seq = 0;
/** A valid lead; every call gets a distinct phone unless overridden. */
export function lead(over = {}) {
  seq += 1;
  return {
    form: 'lead', phone: `+7 (985) ${String(100 + (seq % 800)).padStart(3, '0')}-4${seq % 10}-1${(seq * 3) % 10}`,
    name: 'Иван', service: 'Вывоз снега', comment: 'Нужно вывезти снег',
    consent: true, consentVersion: '2026-12', page: '/vyvoz-snega/',
    utm: { source: 'yandex', medium: 'cpc', campaign: 'snow', term: 'вывоз снега', content: 'a1' },
    yclid: '123', ymClientId: '456', captchaToken: 'tok', hp: '', t: 5000, ...over,
  };
}
