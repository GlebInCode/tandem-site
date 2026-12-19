// Per-IP limits kept in memory only: the IP is never written to the database or the logs.
const MIN10 = 10 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

export class IpLimiter {
  constructor({ ip10min, ipday }) {
    this.ip10min = ip10min;
    this.ipday = ipday;
    this.hits = new Map();
  }

  /** Counts the hit and returns true when allowed; false = over a limit (hit not counted). */
  allow(ip, now) {
    if (this.hits.size > 5000) this.sweep(now);
    const list = (this.hits.get(ip) || []).filter((t) => now - t < DAY);
    const recent = list.filter((t) => now - t < MIN10).length;
    if (recent >= this.ip10min || list.length >= this.ipday) {
      this.hits.set(ip, list);
      return false;
    }
    list.push(now);
    this.hits.set(ip, list);
    return true;
  }

  sweep(now) {
    for (const [ip, list] of this.hits) {
      if (!list.some((t) => now - t < DAY)) this.hits.delete(ip);
    }
  }
}
