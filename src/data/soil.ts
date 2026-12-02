// Data for the soil-removal page /vyvoz-grunta/ (brief docs/pages/briefs/vyvoz-grunta.md, D-65).
// Price and truck sizes come from prices.ts only (D-46). Drafts below are market norms from the brief (§4, §6, §9) shown
// inside <Gap> marks until the client answers; when a number is confirmed, move it to prices.md → prices.ts and delete it here.
import { P, S, rub } from './prices';

export const soilHref = '/vyvoz-grunta/';

export const soilDrafts = {
  loading: '+200 ₽/м³',        // gap soil-price-incl: market «с погрузкой» 600–900 vs «без» 300–700 ₽/м³
  types: '+50…150 ₽/м³',                       // gap soil-types: глина, мокрый, с корнями / бетоном / мусором (market 650–900)
  contaminated: 'по анализу пробы',            // gap soil-contaminated
  center: '+50…70 ₽/м³',                       // gap soil-pass: ТТК / Садовое surcharge (mct-rent)
  pass: 'работаем ночью, есть пропуска в центр',
  perTruck: { dump20: [12, 15], dump30: [18, 20] } as Record<'dump20' | 'dump30', [number, number]>, // gap soil-truck, м³ of soil
  minOrder: 'от одного самосвала',             // gap soil-volume
  access: 'проезд от 3,5 м, без низких проводов, ровная площадка под экскаватор',
  trucksPerDay: 'до 10 самосвалов в день на объект',
  landfills: 'лицензированные полигоны в Московской области',
  pits: 'Копаем котлованы сами: выкопаем под фундамент или подвал и сразу вывезем грунт.',
} as const;

// Reference data (norms, marked «примерно» on the page): bulk density in the ground, т/м³, and the loosening factor
// (how much the volume grows after digging). Sources: СП 45.13330 / ГЭСН tables, rounded.
export type SoilKind = { name: string; note: string; t: [number, number]; k: [number, number] };
export const soilKinds: SoilKind[] = [
  { name: 'Песок', note: 'карьерный, намывной', t: [1.5, 1.6], k: [1.1, 1.2] },
  { name: 'Суглинок', note: 'самый частый грунт в Подмосковье', t: [1.7, 1.8], k: [1.15, 1.3] },
  { name: 'Глина', note: 'тяжёлая, липкая', t: [1.8, 2.0], k: [1.25, 1.35] },
  { name: 'Земля, растительный слой', note: 'верхние 20–30 см участка', t: [1.2, 1.4], k: [1.2, 1.25] },
];

const dec = (n: number) => String(n).replace('.', ',');
export const range = ([a, b]: readonly [number, number], unit = '') => `${dec(a)}–${dec(b)}${unit}`;

// D-50 cost examples: a pit L × W × D → м³ in the ground → loose м³ in trucks (factor 1,25 for loam / clay)
// → trucks of 20 m³ (perTruck range) → cost at the «от» price per m³ of loose soil carried away.
export const looseK = 1.25;
export type SoilExample = { t: string; dims: string; dense: number; loose: number; trucks: [number, number]; cost: string };
export function soilExample(t: string, l: number, w: number, d: number): SoilExample {
  const dense = Math.round(l * w * d);
  const loose = Math.round(dense * looseK / 5) * 5;
  const [lo, hi] = soilDrafts.perTruck.dump20;
  const r = (n: number) => Math.round(n / 1000) * 1000;
  return { t, dims: `${dec(l)} × ${dec(w)} × ${dec(d)} м`, dense, loose, trucks: [Math.ceil(loose / hi), Math.ceil(loose / lo)], cost: `≈ ${rub(r(loose * P.soil))} ₽` };
}

export const soilTrucks = [
  { id: 'dump20' as const, size: S.dump20 },
  { id: 'dump30' as const, size: S.dump30 },
];
