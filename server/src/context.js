import nodemailer from 'nodemailer';
import { IpLimiter } from './limits.js';

/** Everything the app needs; tests override `fetch`, `mailer`, `now`, `log`. */
export function createContext(config, db, overrides = {}) {
  let transport = null;
  return {
    config,
    db,
    fetch: overrides.fetch || globalThis.fetch,
    now: overrides.now || (() => Date.now()),
    log: overrides.log || ((msg) => console.log(`${new Date().toISOString()} ${msg}`)),
    limiter: new IpLimiter(config.limits),
    mailer() {
      if (overrides.mailer) return overrides.mailer;
      transport ??= nodemailer.createTransport({
        host: config.smtp.host,
        port: config.smtp.port,
        secure: config.smtp.port === 465,
        auth: config.smtp.user ? { user: config.smtp.user, pass: config.smtp.pass } : undefined,
        connectionTimeout: 10_000,
        socketTimeout: 20_000,
      });
      return transport;
    },
  };
}
