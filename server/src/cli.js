// npm run leads [N]: the last N leads for us on the server (no web admin, D-187).
import { DatabaseSync } from 'node:sqlite';
import { loadConfig } from './config.js';

const n = Math.min(Math.max(parseInt(process.argv[2] || '20', 10) || 20, 1), 500);
const db = new DatabaseSync(loadConfig().dbPath, { readOnly: true });
const fmt = new Intl.DateTimeFormat('ru-RU', { timeZone: 'Europe/Moscow', dateStyle: 'short', timeStyle: 'short' });
const rows = db.prepare('SELECT * FROM leads ORDER BY id DESC LIMIT ?').all(n);
const outbox = db.prepare('SELECT channel, status FROM outbox WHERE lead_id = ?');

for (const r of rows.reverse()) {
  const ob = outbox.all(r.id).map((o) => `${o.channel}:${o.status}`).join(' ');
  console.log(`№${r.id}  ${fmt.format(r.created_at)}  ${r.form}  ${r.phone || '-'}  ${r.name || '-'}  ${r.service || '-'}${r.marks ? `  [${r.marks}]` : ''}  (${ob})`);
  for (const [k, v] of [['позиция', r.position], ['комментарий', r.comment], ['оценка', r.rating], ['отзыв', r.review_text], ['страница', r.page], ['utm', [r.utm_source, r.utm_medium, r.utm_campaign].filter(Boolean).join('/')]]) {
    if (v) console.log(`      ${k}: ${String(v).replace(/\s+/g, ' ').slice(0, 200)}`);
  }
}
console.log(`-- ${rows.length} шт.`);
