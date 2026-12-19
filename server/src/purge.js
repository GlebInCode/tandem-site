const DAY = 24 * 60 * 60 * 1000;
export const RETENTION_DAYS = 365; // privacy policy: 1 year

/** Deletes leads (and their outbox rows, by cascade) older than a year. Returns the count only. */
export function purgeOld(ctx, now = ctx.now()) {
  const res = ctx.db.prepare('DELETE FROM leads WHERE created_at < ?').run(now - RETENTION_DAYS * DAY);
  const n = Number(res.changes);
  ctx.log(`purge removed=${n}`);
  return n;
}
