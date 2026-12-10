// Data for the pit-digging page /razrabotka-kotlovana/ (brief docs/pages/briefs/razrabotka-kotlovana.md, D-120 / D-121).
// Prices come from prices.ts (digging: pitDig, pitMinM3, excShift, trawl; removal: soil, soilPerTruck, soilMinM3, soilDayM3).
// Machines, scope, start, trenches and documents = client answers 4.1.3–4.1.7 (docs/project/client-answers-2026-12-09.md).
// Slope table = СНиП 12-04-2002 table 1 (п. 5.2.6) and vertical walls п. 5.2.4, checked against the text 2026-12-08.
import { P, rub, soilPerTruck } from './prices';
import { soilKinds } from './soil';

export const KT = '/razrabotka-kotlovana/';

const dec = (n: number) => String(Math.round(n * 100) / 100).replace('.', ',');

// What we dig: typical sizes (general building practice, shown as «обычно»).
export const pitUses: { k: string; t: string; p: string }[] = [
  { k: 'Частный дом', t: 'Под фундаментную плиту', p: 'Котлован на 0,5–0,8 м: плита, песчаная подушка и щебень. Площадь — по плану дома плюс полметра с каждой стороны.' },
  { k: 'Частный дом', t: 'Под дом с подвалом', p: 'Котлован 2–3 м глубиной под подвал или цокольный этаж. Самый большой объём грунта на участке.' },
  { k: 'Фундамент', t: 'Под ленточный фундамент', p: 'Траншея по периметру и под внутренние стены, глубже промерзания грунта.' },
  { k: 'Участок', t: 'Под бассейн', p: 'По размеру чаши плюс 0,3–0,5 м на основание и обратную засыпку.' },
  { k: 'Участок', t: 'Под септик и ЛОС', p: 'По размеру ёмкости плюс запас по бокам; вместе с траншеей под трубу от дома.' },
  { k: 'Компаниям', t: 'Котлован на стройплощадке', p: 'Посменная работа экскаваторов, вывоз грунта потоком самосвалов, талоны и акты для отчёта.' },
];

// Slope steepness without shoring, height : base (СНиП 12-04-2002, table 1). Columns: depth up to 1,5 / 3 / 5 m.
export const slopeDepths = [1.5, 3, 5] as const;
export const slopes: { name: string; m: [number, number, number] }[] = [
  { name: 'Насыпной', m: [0.67, 1, 1.25] },
  { name: 'Песок', m: [0.5, 1, 1] },
  { name: 'Супесь', m: [0.25, 0.67, 0.85] },
  { name: 'Суглинок', m: [0, 0.5, 0.75] },
  { name: 'Глина', m: [0, 0.25, 0.5] },
];
export const slopeText = (m: number) => (m === 0 ? 'отвесно' : `1:${dec(m)}`);
// Vertical walls without shoring are allowed only above groundwater, no deeper than (п. 5.2.4):
export const vertical = [['песок и насыпной грунт', 1], ['супесь', 1.25], ['суглинок и глина', 1.5]] as const;

// Soils for the calculator: client loosening factors (soil.ts) + slope rows above.
const k = (name: string) => soilKinds.find(s => s.name === name)!.k;
export const calcSoils = [
  { label: 'Суглинок', k: k('Суглинок'), m: slopes[3].m },
  { label: 'Глина', k: k('Глина'), m: slopes[4].m },
  { label: 'Песок', k: k('Песок'), m: slopes[1].m },
];

// Slope ratio for a depth (table columns are «не более»); null = deeper than 5 m → by project (п. 5.2.7).
export const slopeAt = (m: readonly number[], depth: number) => {
  const i = slopeDepths.findIndex(d => depth <= d);
  return i < 0 ? null : m[i];
};

// Pit volume with slopes: bottom L × W, depth H, slope 1:m → prismoid (top grows by 2·m·H).
export function pitVolume(l: number, w: number, h: number, m = 0) {
  const a1 = l * w, a2 = (l + 2 * m * h) * (w + 2 * m * h), am = (l + m * h) * (w + m * h);
  return (h / 6) * (a1 + a2 + 4 * am);
}

// D-50 worked examples: vertical walls (or a small pit), loam: dense m³ → loose (upper loam factor) → 20 m³ trucks → removal ₽.
export function pitExample(t: string, l: number, w: number, h: number) {
  const dense = Math.round(pitVolume(l, w, h));
  const kk = k('Суглинок')[1];
  const loose = Math.round(dense * kk);
  const [lo, hi] = soilPerTruck.dump20;
  const trucks = [Math.ceil(loose / hi), Math.ceil(loose / lo)];
  return {
    t,
    rows: [
      ['Размеры', `${dec(l)} × ${dec(w)} × ${dec(h)} м`],
      ['Грунта в котловане', `${dense} м³`],
      [`Вывезти (суглинок × ${dec(kk)})`, `≈ ${loose} м³`],
      ['Самосвалов 20 м³', trucks[0] === trucks[1] ? `${trucks[0]}` : `${trucks[0]}–${trucks[1]}`],
    ] as [string, string][],
    total: `≈ ${rub(Math.round(loose * P.soil / 1000) * 1000)} ₽`,
  };
}

// Trenches (block #transhei).
export const trenchUses = [
  { t: 'Под ленточный фундамент', p: 'По разметке фундамента, с ровным дном под опалубку.' },
  { t: 'Водопровод и канализация', p: 'От колодца, скважины или септика к дому, глубже промерзания.' },
  { t: 'Кабель и газ', p: 'Под электрокабель, слаботочку и газовую трубу по проекту.' },
  { t: 'Дренаж и ливнёвка', p: 'Траншеи под дренажную трубу и ливневые лотки вокруг дома.' },
];
