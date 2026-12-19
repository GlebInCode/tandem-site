// Config comes only from environment variables (systemd EnvironmentFile or node --env-file).

const DEFAULT_LIMITS = { ip10min: 3, ipday: 10, minfill: 3000 };

function parseLimits(raw) {
  const limits = { ...DEFAULT_LIMITS };
  for (const part of String(raw || '').split(',')) {
    const [k, v] = part.split('=').map((s) => s.trim());
    if (k in limits && Number.isFinite(Number(v)) && Number(v) >= 0) limits[k] = Number(v);
  }
  return limits;
}

export function loadConfig(env = process.env) {
  const list = (v) => String(v || '').split(',').map((s) => s.trim()).filter(Boolean);
  const smtpPort = Number(env.SMTP_PORT || 465);
  // DRY_RUN=true (local work only): Telegram and email are printed to the console instead of being sent.
  const dryRun = String(env.DRY_RUN || '').toLowerCase() === 'true';
  return {
    dryRun,
    host: env.HOST || '127.0.0.1',
    port: Number(env.PORT || 8787),
    dbPath: env.DB_PATH || '/var/lib/tandem/leads.db',
    allowedOrigins: list(env.ALLOWED_ORIGINS),
    tg: dryRun ? { token: 'dry-run', chatId: 'dry-run' } : env.TG_TOKEN && env.TG_CHAT_ID ? { token: env.TG_TOKEN, chatId: env.TG_CHAT_ID } : null,
    smtp: dryRun ? { host: 'dry-run', port: 465, user: '', pass: '', to: 'dry-run' } : env.SMTP_HOST && env.MAIL_TO
      ? {
          host: env.SMTP_HOST,
          port: smtpPort,
          user: env.SMTP_USER || '',
          pass: env.SMTP_PASS || '',
          to: env.MAIL_TO,
        }
      : null,
    captchaOn: String(env.CAPTCHA_ON || '').toLowerCase() === 'true',
    captchaKey: env.CAPTCHA_SERVER_KEY || '',
    limits: parseLimits(env.LIMITS),
  };
}
