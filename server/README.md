# TANDEM lead server

Purpose: receives the site forms (`lead`, `order`, `review`), stores them in SQLite, then notifies the owner: a Telegram notice without personal data and a full email. Spec: `docs/pages/briefs/launch-readiness.md` section 4 in the project repo (decisions D-187, D-188).

Updated: 2026-12-19

Stack: Node 24, [Hono](https://hono.dev), `node:sqlite`, `nodemailer`, Telegram Bot API through `fetch`. Three runtime dependencies. Listens on `127.0.0.1:8787` only; Caddy proxies `/api/*` to it.

## Run

```sh
cd server
npm ci
cp .env.example .env        # fill in; for local work set DB_PATH=./data/leads.db and ALLOWED_ORIGINS=http://localhost:4321
node --env-file=.env src/index.js
npm test                    # node:test, no network, no real services
npm run leads -- 50         # last 50 leads (reads DB_PATH from .env)
```

On the server the env file is `/etc/tandem/lead.env` (mode 600, owner `tandem-leads`):

```sh
sudo -u tandem-leads node --env-file=/etc/tandem/lead.env /opt/tandem/server/src/cli.js 50
```

The `ExperimentalWarning` about SQLite in the log is expected (see below).

## API

| Route | Answer |
|---|---|
| `POST /api/lead` | `200 {ok, id}` stored; `200 {ok}` without id = rejected bot (nothing stored); `400 {error: field}`; `429`; `500` |
| `GET /api/health` | `200 {ok, outboxPending, outboxOldestAgeSec}` for the uptime monitor, no personal data |

Body: `form` (`lead`/`order`/`review`), `phone`, `name?`, `service?`, `position?`, `comment?`, `consent: true`, `consentVersion`, `page`, `utm`, `yclid?`, `ymClientId?`, `captchaToken`, `hp` (honeypot, empty), `t` (ms since the form was shown). Review adds `rating` (1-5), `text`, `place?`, `publishConsent`; its phone is optional.

## Local end-to-end (prod build against this server)

From `site/`, in three terminals (nothing is sent: `DRY_RUN=true` prints the Telegram text and the email to the server console):

```sh
# 1. lead server
cd server && npm ci
DRY_RUN=true DB_PATH=./data/leads.db ALLOWED_ORIGINS=http://localhost:4322 LIMITS=ip10min=100,ipday=100 node src/index.js
# 2. build the site the way production does (PUBLIC_API=/api), without the real Metrika counter, then serve it with /api proxied
npm run build:local && npm run serve:local        # http://localhost:4322
# 3. leads: npm run leads  (in server/, same DB_PATH)
```

Optional: `PUBLIC_CAPTCHA_SITEKEY=<key>` at build time turns the invisible captcha on (the server then needs `CAPTCHA_ON=true` and `CAPTCHA_SERVER_KEY`). Without a sitekey the forms send without a token. Do not press «Принять» on a build made with the real `PUBLIC_YM_ID`: it sends hits to the live counter.

Checks run in this order (`src/app.js`): body size / JSON / Origin, honeypot and fill time, consent, field formats, limits (per IP in memory, per phone repeat within 24 h), SmartCaptcha, links in free text.

## Env

All names are in `.env.example`.

| Name | Meaning |
|---|---|
| `HOST`, `PORT` | listen address, default `127.0.0.1:8787` |
| `DB_PATH` | SQLite file, production `/var/lib/tandem/leads.db` |
| `ALLOWED_ORIGINS` | comma-separated site origins; any other `Origin` is rejected |
| `TG_TOKEN`, `TG_CHAT_ID` | Telegram; empty = no Telegram rows |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_TO` | email; port 465 = TLS; empty `SMTP_HOST` = no email rows |
| `CAPTCHA_ON`, `CAPTCHA_SERVER_KEY` | SmartCaptcha check; only the exact value `true` switches it on |
| `DRY_RUN` | `true` = print notifications to the console, send nothing (local work only) |
| `LIMITS` | `ip10min=3,ipday=10,minfill=3000` (defaults) |

## How it behaves

- Save first: the lead and its outbox rows are one transaction, then the answer. A worker (every 30 s) sends due rows; retries after 1, 5, 15, 60 min, then hourly for 24 h, then the row is `dead`.
- One hour of failing rows sends one alert (email, and Telegram if it works); it re-arms when the queue clears.
- Telegram shows the service only if it is exactly one of `src/services.js` (same list as the lead form select; `test/services.test.js` fails when they differ); anything else is left out (D-190).
- Telegram: more than 10 notices in a rolling hour send one «Подозрительно много заявок» message, then none for the hour. Email is never capped.
- Marks: `repeat` (same phone within 24 h, lead and order together, reviews apart: no Telegram, email says «повтор заявки №N»), `suspect` (link in free text: email only), `captcha_unchecked` (Yandex did not answer: accepted), `captcha_missing` (no token at all: script blocked or not loaded; email only, no Telegram, D-190; a present but failed token is still a silent reject).
- SmartCaptcha is checked against `https://smartcaptcha.cloud.yandex.ru/validate` (see `src/captcha.js`).
- No IP or user agent is stored; logs hold lead ids and results only, never a phone or a name.
- A job at start and every 24 h deletes leads older than 365 days (privacy policy term) and logs the count.

## Why `node:sqlite`

It works in Node 24 without any flag and removes a native build (`better-sqlite3`) from a Russian server where fetching prebuilt binaries from GitHub is unreliable. It is still marked experimental in Node 24 (one warning at start); the API we use (`DatabaseSync`, `prepare`, `exec`) is small. If it ever breaks, `better-sqlite3` is a near drop-in for `src/db.js`. Node 24.4 or newer is required.

## systemd

`deploy/tandem-leads.service`: user `tandem-leads` (no shell, no sudo), `Restart=always`, `NoNewPrivileges`, `ProtectSystem=strict`, `ReadWritePaths=/var/lib/tandem`.

```sh
sudo useradd --system --home /var/lib/tandem --shell /usr/sbin/nologin tandem-leads
sudo install -d -o tandem-leads -g tandem-leads -m 700 /var/lib/tandem
sudo install -d -m 755 /etc/tandem && sudo install -o tandem-leads -g tandem-leads -m 600 .env.example /etc/tandem/lead.env   # then edit
sudo cp deploy/tandem-leads.service /etc/systemd/system/ && sudo systemctl daemon-reload
sudo systemctl enable --now tandem-leads
curl -s http://127.0.0.1:8787/api/health
```

Backups (`sqlite3 .backup`, 7 days) and the Caddy `reverse_proxy` block are server work, described in the project repo (`docs/project/timeweb-setup.md`).
