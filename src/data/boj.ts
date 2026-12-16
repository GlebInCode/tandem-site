// Data of /vyvoz-musora/boj-betona/ (brief docs/pages/briefs/boj-betona.md, D-164): weight table and ФККО rows.
// Tonnes come from prices.ts (N) and waste.ts (dump trucks: draft, gap dt-payload); m³ = tonnes ÷ heavyDensity, never typed.
import { N, S, wasteHref } from './prices';
import { dumpT, heavyFit } from './waste';

const nb = '\u00a0';
const fmt = ([lo, hi]: readonly [number, number]) => (hi < 1 ? 'меньше 1' : lo === hi ? `≈ ${hi}` : `≈ ${Math.max(lo, 1)}–${hi}`) + `${nb}м³`;

export type WeightRow = { name: string; href?: string; t: number; fit: string; draft?: boolean };
// Order: small to large. Dump trucks are a draft until the client gives tonnes (gap dt-payload).
export const weightRows: WeightRow[] = [
  { name: 'Газель', href: wasteHref.gazel, t: N.gazelT },
  { name: `Контейнер ${S.container8}${nb}м³`, href: wasteHref.container8, t: N.container8T },
  { name: `Контейнер ${S.container20}${nb}м³`, href: wasteHref.container20, t: N.container20T },
  { name: `Контейнер ${S.container27}${nb}м³`, href: wasteHref.container27, t: N.container27T },
  { name: `Самосвал ${S.dump20}${nb}м³`, href: wasteHref.dump, t: dumpT[20], draft: true },
  { name: `Самосвал ${S.dump30}${nb}м³`, href: wasteHref.dump, t: dumpT[30], draft: true },
].map(r => ({ ...r, fit: fmt(heavyFit(r.t)) }));

// Codes checked 2026-12-16 against the order of Rosprirodnadzor of 22.05.2017 N 242 (text on rpn.gov.ru), section 8 «Отходы строительства и ремонта».
export type Fkko = { code: string; name: string; note: string; cls: 5 };
export const fkkoBoj: Fkko[] = [
  { code: '8 22 201 01 21 5', name: 'лом бетонных изделий, отходы бетона в кусковой форме', note: 'бой бетона', cls: 5 },
  { code: '8 22 301 01 21 5', name: 'лом железобетонных изделий, отходы железобетона в кусковой форме', note: 'ЖБИ, плиты, сваи', cls: 5 },
  { code: '8 23 101 01 21 5', name: 'лом строительного кирпича незагрязненный', note: 'бой кирпича', cls: 5 },
  { code: '8 12 201 01 20 5', name: 'лом кирпичной кладки от сноса и разборки зданий', note: 'кирпич после сноса', cls: 5 },
];
