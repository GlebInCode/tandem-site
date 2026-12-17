// Service area map renderer (D-128…D-131; prototype design/geography.html). One function draws both maps:
// the interactive map on /dostavka/ ([data-geomap="full"]) and the static mini-map in service blocks ([data-geomap="mini"]).
// Projection: km from the Moscow centre with a soft fisheye r' = Rm·(r/Rm)^K, so towns near МКАД get room.
// Contours: Douglas-Peucker + Chaikin smoothing (shape is recognisable, not exact — user 2026-12-09).
import { outline, dirs, areas, neighbours, keyTowns, objectClusters, objectsSpread } from '../data/geo';

type P = [number, number];
const C: P = [55.7558, 37.6173], CS = Math.cos(C[0] * Math.PI / 180), Rm = 175, K = 0.6;
const pj = (la: number, lo: number): P => {
  const x = (lo - C[1]) * 111.32 * CS, y = (la - C[0]) * 110.57, r = Math.hypot(x, y);
  if (!r) return [0, 0];
  const f = Rm * Math.pow(r / Rm, K) / r;
  return [x * f, -y * f];
};
const fr = (r: number) => Rm * Math.pow(r / Rm, K);

function dp(p: P[], tol: number): P[] {
  if (p.length < 3) return p.slice();
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1;
  const st: [number, number][] = [[0, p.length - 1]];
  while (st.length) {
    const [a, b] = st.pop()!, ax = p[a][0], ay = p[a][1], dx = p[b][0] - ax, dy = p[b][1] - ay, L = Math.hypot(dx, dy) || 1;
    let mx = 0, mi = -1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs(dy * (p[i][0] - ax) - dx * (p[i][1] - ay)) / L; if (d > mx) { mx = d; mi = i; } }
    if (mx > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
// closed ring: split at the vertex farthest from the first, simplify both halves, then Chaikin corner cutting
function soften(ring: P[], tol: number, it: number): P[] {
  let p = ring.slice();
  if (p.length > 2 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop();
  let f = 0, m = 0;
  p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (d > m) { m = d; f = i; } });
  p = dp(p.slice(0, f + 1), tol).concat(dp(p.slice(f).concat([p[0]]), tol).slice(1, -1));
  for (let k = 0; k < it; k++) {
    const q: P[] = [];
    for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); }
    p = q;
  }
  return p;
}
const prj = (ring: P[]) => ring.map(([lo, la]) => pj(la, lo));
const OB = soften(prj(outline.oblast), 4.5, 4), MO = soften(prj(outline.moscow), 2.6, 4), ZG = soften(prj(outline.zelenograd), .6, 3);
// southern districts (D-165): light tint + name; Раменский keeps its holes (Жуковский, Бронницы) via evenodd
const AR = areas.map(a => {
  const rings = outline.districts[a.id].map(r => soften(prj(r), 1.2, 3)), o = rings[0];
  return { ...a, rings, c: [o.reduce((s, q) => s + q[0], 0) / o.length, o.reduce((s, q) => s + q[1], 0) / o.length] as P };
});
const ell = (la: number, lo: number, a: number, b: number) => { const r: P[] = []; for (let i = 0; i < 72; i++) { const t = i / 72 * 2 * Math.PI; r.push(pj(la + a * Math.sin(t), lo + b * Math.cos(t))); } return r; };
const MK = ell(55.745, 37.615, .17, .235), RT = fr(4.6); // МКАД (generalised) and ТТК radius in map km
const inside = (q: P, poly: P[]) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// roads start at the ТТК ring; a road that stops inside the oblast is continued along its last bearing past the border
const RD: P[][][] = dirs.map(d => d.roads.map(r => {
  const p = r.map(q => pj(q[0], q[1])), a = p[0], l = Math.hypot(a[0], a[1]), out: P[] = [[a[0] * RT / l, a[1] * RT / l]];
  for (const q of p) { const z = out[out.length - 1]; if (Math.hypot(q[0] - z[0], q[1] - z[1]) > 5 || q === p[p.length - 1]) out.push(q); }
  const e = out[out.length - 1], f = out[out.length - 2], L = Math.hypot(e[0] - f[0], e[1] - f[1]), v = [(e[0] - f[0]) / L, (e[1] - f[1]) / L];
  if (inside(e, OB)) { let t = 0; while (t < 120 && inside([e[0] + v[0] * t, e[1] + v[1] * t], OB)) t += 1; t += 5; out.push([e[0] + v[0] * t, e[1] + v[1] * t]); }
  return out;
}));

// Object dots: seeded random (same picture on every load), Gaussian clusters + scattered single points; a minimum gap
// between dots keeps them from clumping, the randomness keeps them off any visible grid.
const OBJ: P[] = (() => {
  let seed = 20261209;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const out: P[] = [], gap = 2.6; // map km
  const tryAdd = (la: number, lo: number) => {
    const q = pj(la, lo);
    if (!(inside(q, OB) || inside(q, MO) || inside(q, MK)) || out.some(o => Math.hypot(o[0] - q[0], o[1] - q[1]) < gap)) return false;
    out.push(q); return true;
  };
  for (const [la, lo, sd, n] of objectClusters) {
    let got = 0;
    for (let i = 0; i < n * 40 && got < n; i++) if (tryAdd(la + gauss() * sd / 110.57, lo + gauss() * sd / (111.32 * CS))) got++;
  }
  for (let got = 0, i = 0; got < objectsSpread && i < 2000; i++) {
    const a = rnd() * 2 * Math.PI, r = 35 + rnd() * 95; // km from the centre
    if (tryAdd(C[0] + r * Math.sin(a) / 110.57, C[1] + r * Math.cos(a) / (111.32 * CS))) got++;
  }
  return out;
})();
const bx = [Math.min(...OB.map(p => p[0])), Math.max(...OB.map(p => p[0])), Math.min(...OB.map(p => p[1])), Math.max(...OB.map(p => p[1]))];
const cv = document.createElement('canvas').getContext('2d')!;
const tw = (t: string, f: number, wt?: number) => { cv.font = `${wt || 400} ${f}px "Golos Text",sans-serif`; return cv.measureText(t).width; };
const f1 = (n: number) => n.toFixed(1);
// smooth open curve: Catmull-Rom tangents scaled by segment length (no overshoot loops)
function curve(p: P[]) {
  let s = `M${f1(p[0][0])},${f1(p[0][1])}`;
  const u = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2, L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3, t1 = u(p0, p2), t2 = u(p1, p3);
    s += `C${f1(p1[0] + t1[0] * L)},${f1(p1[1] + t1[1] * L)} ${f1(p2[0] - t2[0] * L)},${f1(p2[1] - t2[1] * L)} ${f1(p2[0])},${f1(p2[1])}`;
  }
  return s;
}
const ring = (p: P[]) => 'M' + p.map(q => f1(q[0]) + ',' + f1(q[1])).join('L') + 'Z';

type Opts = { compact?: boolean; maxH?: number; active?: string | null; links: Record<string, string> };
function drawMap(svg: SVGSVGElement, box: HTMLElement, o: Opts) {
  const W = box.clientWidth; if (!W) return;
  const cmp = !!o.compact, phone = !cmp && W < 600, act = o.active;
  const padX = cmp ? 12 : phone ? 12 : 170, padY = cmp ? 12 : phone ? 14 : 44, bw = bx[1] - bx[0], bh = bx[3] - bx[2];
  let k = (W - 2 * padX) / bw; if (cmp && o.maxH) k = Math.min(k, (o.maxH - 2 * padY) / bh);
  const H = Math.round(bh * k + 2 * padY), offX = (W - bw * k) / 2; box.style.height = H + 'px';
  const bX = (p: P) => offX + (p[0] - bx[0]) * k, bY = (p: P) => padY + (p[1] - bx[2]) * k;
  let z = 1, tx = 0, ty = 0;
  if (phone && act) { // phone: zoom to the chosen direction
    const g = dirs.find(d => d.id === act)!, pts = g.towns.map(t => pj(t.lat, t.lon)).concat([[0, 0]]), xs = pts.map(bX), ys = pts.map(bY),
      x1 = Math.min(...xs), x2 = Math.max(...xs), y1 = Math.min(...ys), y2 = Math.max(...ys);
    z = Math.max(1, Math.min(2.6, (W - 170) / Math.max(x2 - x1, 1), (H - 70) / Math.max(y2 - y1, 1))); tx = W / 2 - (x1 + x2) / 2 * z; ty = H / 2 - (y1 + y2) / 2 * z;
  }
  const zk = k * z, X = (p: P) => bX(p) * z + tx, Y = (p: P) => bY(p) * z + ty, M = (pts: P[]) => pts.map(p => [X(p), Y(p)] as P);
  const c0: P = [X([0, 0]), Y([0, 0])];
  // label placement: greedy, cost = overlap with placed labels + 8× overlap with dots + edge penalty
  const cfs = cmp ? 10 : 11, boxes: number[][] = [[W - 12 - tw('© OpenStreetMap', cfs), H - 8 - cfs, W, H]], dotB: number[][] = [];
  const ovl = (b: number[], q: number[]) => Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1]));
  const ov = (b: number[]) => dotB.reduce((a, q) => a + 8 * ovl(b, q), 0) + boxes.reduce((a, q) => a + ovl(b, q), 0) + (b[0] < 4 || b[2] > W - 4 || b[1] < 2 || b[3] > H - 2 ? 1e5 : 0);
  const halo = 'paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round';
  type Line = [string, number, number, string];
  const place = (lines: Line[], x: number, y: number, cands: [number, number, string][], force?: boolean, cls?: string) => {
    const w = Math.max(...lines.map(l => tw(l[0], l[1], l[2]))), fs = lines[0][1], h = lines.slice(1).reduce((a, l) => a + l[1] + 4, 0);
    let best: any = null;
    for (const [dx, dy, anc] of cands) {
      const x0 = anc === 'end' ? x + dx - w : anc === 'middle' ? x + dx - w / 2 : x + dx, b = [x0 - 2, y + dy - fs + 1, x0 + w + 2, y + dy + h + 4], c = ov(b),
        cost = c + (Math.abs(dx) + Math.abs(dy)) * 0.5;
      if (!best || cost < best.cost) best = { dx, dy, anc, b, c, cost };
      if (!c) break;
    }
    if (best.c && !force) return '';
    const { dx, dy, anc, b } = best; boxes.push(b);
    let yy = y + dy, s = '';
    lines.forEach((l, i) => { if (i) yy += l[1] + 4; s += `<text x="${f1(x + dx)}" y="${f1(yy)}" text-anchor="${anc}" font-size="${l[1]}" font-weight="${l[2]}" fill="${l[3]}" style="${halo}">${l[0]}</text>`; });
    return cls ? `<g class="hz" data-d="${cls}">${s}</g>` : s;
  };
  const around = (side: number) => {
    const a = side > 0 ? ['start', 'end'] : ['end', 'start'], r: [number, number, string][] = [];
    for (const d of [8, 14, 20]) r.push([d * side, 5, a[0]], [-d * side, 5, a[1]], [0, -d - 1, 'middle'], [0, d + 11, 'middle'], [d * side, -d + 3, a[0]], [d * side, d + 9, a[0]], [-d * side, -d + 3, a[1]], [-d * side, d + 9, a[1]]);
    return r;
  };

  // base: oblast, city area (Moscow incl. New Moscow, Zelenograd)
  let s = `<path d="${ring(M(OB))}" fill="#fff" stroke="#c8c8c8" stroke-width="1.25" stroke-linejoin="round"/>` +
    AR.map(a => `<path${cmp ? '' : ` class="hz" data-d="${a.dir}"`} d="${a.rings.map(r => ring(M(r))).join('')}" fill-rule="evenodd" fill="#fbe9dc" fill-opacity="${act && act !== a.dir ? .45 : 1}" stroke="#eab796" stroke-width=".9" stroke-dasharray="3 2.5" stroke-linejoin="round"/>`).join('') +
    `<path d="${ring(M(MO))}" fill="#e9e9e9" stroke="#cdcdcd" stroke-width=".75" stroke-linejoin="round"/><path d="${ring(M(ZG))}" fill="#e9e9e9" stroke="#cdcdcd" stroke-width=".75"/>`;
  const rT = RT * zk, showT = rT > 26;
  // roads: white casing, grey line; the active direction is drawn last in ink
  const sw = cmp ? 1.75 : 2.5; let cas = '', rd = '', hot = '', hits = '';
  dirs.forEach((d, i) => {
    const on = act === d.id, dim = act && !on;
    for (const r of RD[i]) {
      const p = curve(M(r));
      cas += `<path d="${p}" fill="none" stroke="#fff" stroke-width="${sw + 3}" stroke-linecap="round"/>`;
      const ln = `<path d="${p}" fill="none" stroke="${on ? '#171717' : dim ? '#dadada' : '#b9b9b9'}" stroke-width="${on ? sw + 1 : sw}" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (on) hot += ln; else rd += ln;
      if (!cmp) hits += `<path class="hz" data-d="${d.id}" d="${p}" fill="none" stroke="transparent" stroke-width="14" stroke-linecap="round"/>`;
    }
  });
  s += cas + rd + hot;
  // inside МКАД the roads sit under a light veil: the city reads first, the radials still show through
  s += `<path d="${ring(M(MK))}" fill="#e6e6e6" fill-opacity="${cmp ? .9 : .7}" stroke="#6b6b6b" stroke-width="${cmp ? 1.1 : 1.4}"/>` + hits;
  if (showT) s += `<circle cx="${f1(c0[0])}" cy="${f1(c0[1])}" r="${f1(rT)}" fill="#e2e2e2" stroke="#a8a8a8" stroke-width="1"/>`;
  // objects: small orange dots over roads and city, under towns and labels (user 2026-12-09, D-132)
  const orr = cmp ? 1.6 : phone ? (act ? 2.6 : 2) : 2.4;
  s += `<g fill="#e85d2a" fill-opacity="${act ? .45 : .85}" pointer-events="none">` + OBJ.map(q => `<circle cx="${f1(X(q))}" cy="${f1(Y(q))}" r="${orr}"/>`).join('') + '</g>';
  let dots = '', labels = '';
  const mfs = cmp ? (W < 480 ? 13 : 15) : phone ? 13 : 18;
  labels += place([['Москва', mfs, 600, '#171717']], c0[0], c0[1] + mfs * 0.36, [[0, 0, 'middle']], true);
  // overview maps (mini-map, phone without a direction) show only the towns they name plus town pages: unnamed circles crowd the south (D-165)
  const shown = (n: string) => !(cmp || (phone && !act)) || keyTowns.includes(n) || !!o.links[n];
  for (const d of dirs) for (const t of d.towns) { if (!shown(t.name)) continue; const q = pj(t.lat, t.lon), x = X(q), y = Y(q); dotB.push([x - 5, y - 5, x + 5, y + 5]); }
  if (!cmp && !phone) {
    const nm = pj(55.43, 37.18); labels += place([['Новая Москва', 12, 400, '#6b6b6b']], X(nm), Y(nm), [[0, 0, 'middle'], [0, 10, 'middle']]);
    const zg = pj(55.985, 37.2); labels += place([['Зеленоград', 12, 400, '#6b6b6b']], X(zg), Y(zg), [[0, -11, 'middle'], [-12, 4, 'end'], [12, 4, 'start']]);
  }
  const tfs = cmp || phone ? 12 : 14;
  // labels in keyTowns order (south first, D-165), so the key towns win the space on the mini-map and the phone
  const rank = (n: string) => { const i = keyTowns.indexOf(n); return i < 0 ? 99 : i; }, jobs: { n: string; go: () => string }[] = [];
  for (const d of dirs) {
    const on = act === d.id, dim = act && !on;
    for (const t of d.towns) {
      if (!shown(t.name)) continue;
      const q = pj(t.lat, t.lon), x = X(q), y = Y(q), page = !!o.links[t.name], r = (page ? 5.5 : 4) * (cmp ? .85 : 1);
      dots += `<circle${cmp ? '' : ` class="hz" data-d="${d.id}"`} cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${page ? '#171717' : '#fff'}" stroke="#171717" stroke-opacity="${dim ? .35 : 1}" fill-opacity="${dim && page ? .35 : 1}" stroke-width="${cmp ? 1.5 : 1.75}"/>`;
      if ((cmp || (phone && !act)) && !keyTowns.includes(t.name)) continue; // a town page dot without a label
      if (phone && act && !on) continue;
      // the first four key towns always get a label, but only right next to their dot (never a far, misleading spot)
      const must = (cmp || phone) && rank(t.name) < 4, cands = around(x >= c0[0] ? 1 : -1);
      jobs.push({ n: t.name, go: () => place([[t.name, tfs, on ? 600 : 400, dim ? '#a3a3a3' : '#171717']], x, y, must ? cands.slice(0, 8) : cands, !(cmp || phone) || must) });
    }
  }
  jobs.sort((a, b) => rank(a.n) - rank(b.n)).forEach(j => labels += j.go());
  if (!cmp && !phone) for (const a of AR) {
    const dim = act && act !== a.dir, x = X(a.c), y = Y(a.c), c: [number, number, string][] = [[0, 0, 'middle']];
    for (const d of [14, 26, 38]) c.push([0, -d, 'middle'], [0, d, 'middle'], [d, 0, 'start'], [-d, 0, 'end']);
    labels += place([[a.name, 12, 600, dim ? '#c9a690' : '#a4552e']], x, y, c, true, a.dir);
  }
  if (!cmp && !phone) {
    dirs.forEach((d, i) => {
      const on = act === d.id, dim = act && !on, end = (r: P[]) => Math.hypot(...r[r.length - 1]);
      const lg = RD[i].reduce((a, b, j) => end(b) > end(RD[i][a]) ? j : a, 0);
      RD[i].forEach((r, j) => {
        const e = r[r.length - 1], x = X(e), y = Y(e), ux = x - c0[0], uy = y - c0[1], ul = Math.hypot(ux, uy), nx = ux / ul, ny = uy / ul,
          anc = Math.abs(nx) < .35 ? 'middle' : nx > 0 ? 'start' : 'end', ox = nx * 10, oy = ny * 12 + (anc === 'middle' ? (ny > 0 ? 10 : -4 - (j === lg ? 16 : 0)) : 4);
        const ink = dim ? '#a3a3a3' : '#171717', mut = dim ? '#b5b5b5' : '#6b6b6b';
        const lines: Line[] = j === lg ? [[d.name, 14, 600, ink], [d.roadNames[j], 12, 400, mut]] : [[d.roadNames[j], 12, 400, mut]];
        labels += place(lines, x, y, [[ox, oy, anc], [ox, oy - 18, anc], [ox, oy + 18, anc], [ox, oy - 34, anc], [ox, oy + 34, anc]], true, d.id);
      });
    });
    for (const n of neighbours) { const q = pj(n[1], n[2]); labels += place([[n[0], 12, 400, '#a3a3a3']], X(q), Y(q), [[0, 0, 'middle'], [0, -14, 'middle'], [0, 14, 'middle']]); }
  }
  s += dots + labels + `<text x="${W - 8}" y="${H - 8}" text-anchor="end" font-size="${cfs}" fill="#9a9a9a" style="${halo};stroke:#f4f4f4">© OpenStreetMap</text>`;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.innerHTML = s;
}

// ---------- wiring ----------
const redraws: (() => void)[] = [];

for (const fig of document.querySelectorAll<HTMLElement>('[data-geomap="mini"]')) {
  const svg = fig.querySelector('svg')!, links = JSON.parse(fig.dataset.links || '{}');
  let lw = 0;
  const draw = (force?: boolean) => { if (!force && fig.clientWidth === lw) return; lw = fig.clientWidth; drawMap(svg, fig, { compact: true, maxH: fig.clientWidth < 480 ? 320 : 360, links }); };
  redraws.push(() => draw(true)); new ResizeObserver(() => draw()).observe(fig); draw();
}

for (const root of document.querySelectorAll<HTMLElement>('[data-geomap="full"]')) {
  const fig = root.querySelector<HTMLElement>('.gm-fig')!, svg = fig.querySelector('svg')!, links = JSON.parse(root.dataset.links || '{}');
  const list = root.querySelector<HTMLElement>('.gm-list'), nav = root.querySelector<HTMLElement>('.gm-dirs');
  let active: string | null = null, lock: string | null = null, lw = 0;
  const pick = (id: string | null) => {
    active = id; drawMap(svg, fig, { active, links });
    list?.querySelectorAll<HTMLElement>('.gm-grp[data-d]').forEach(g => g.classList.toggle('on', !!id && g.dataset.d === id));
    nav?.querySelectorAll<HTMLElement>('a').forEach(a => a.setAttribute('aria-current', String(a.dataset.d === id)));
  };
  const hover = (e: Event, sel: string) => { const g = (e.target as Element).closest<HTMLElement>(sel); const id = g ? g.dataset.d! : lock; if (id !== active) pick(id); };
  svg.addEventListener('mouseover', e => hover(e, '.hz'));
  svg.addEventListener('mouseleave', () => pick(lock));
  svg.addEventListener('click', e => { const g = (e.target as Element).closest<HTMLElement>('.hz'); lock = g ? g.dataset.d! : null; pick(lock); });
  list?.addEventListener('mouseover', e => hover(e, '.gm-grp[data-d]'));
  list?.addEventListener('mouseleave', () => pick(lock));
  nav?.addEventListener('click', e => {
    const a = (e.target as Element).closest<HTMLElement>('a'); if (!a) return;
    e.preventDefault(); lock = lock === a.dataset.d ? null : a.dataset.d!; pick(lock);
  });
  redraws.push(() => pick(active));
  new ResizeObserver(() => { if (fig.clientWidth !== lw) { lw = fig.clientWidth; pick(active); } }).observe(fig);
}

// label widths depend on the web font
document.fonts?.ready.then(() => redraws.forEach(f => f()));
