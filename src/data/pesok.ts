// Data for the sand pages: hub /nerudnye-materialy/pesok/, /pesok/karernyj/, /pesok/mytyj/ (briefs docs/pages/briefs/pesok.md,
// pesok-karernyj-mytyj.md; D-116 / D-117). Prices only from prices.ts (D-46): catalog rows snd_quarry, snd_washed, snd_washed_fine.
// ГОСТ values are checked against ГОСТ 8736-2025 (in force from 01.06.2026; research/materials-2026-12/pesok/gost-8736-2025.md).
// Densities, «typical» passport values and truck loads are market drafts shown inside <Gap> marks until the client answers
// (gaps snd-specs, lm-truck). When a number is confirmed, move it to docs/project/prices.md → prices.ts and delete it here.
import { priceOf, trucksT } from './shcheben';

export const PS = '/nerudnye-materialy/pesok/';
export const KR = `${PS}karernyj/`;
export const MY = `${PS}mytyj/`;

// Bulk density draft (т/м³), loose, natural moisture — market range 1,5–1,6 on 6 of 8 competitor pages.
export const sandDensity = 1.5;
export const sandDRange = '1,5–1,6';

export type SandType = { id: string; name: string; short: string; href: string; anchor?: string; use: string; uses: string[] };
export const sandTypes: SandType[] = [
  { id: 'snd_quarry', name: 'Песок карьерный', short: 'Карьерный', href: KR,
    use: 'Подсыпка, засыпка траншей, подушка под фундамент, подъём участка',
    uses: ['подушка под фундамент и отмостку', 'обратная засыпка траншей и котлованов', 'подъём и выравнивание участка', 'основание под плитку, дорожки и площадки'] },
  { id: 'snd_washed', name: 'Песок мытый', short: 'Мытый', href: MY,
    use: 'Бетон, стяжка, кладочный раствор',
    uses: ['бетон для фундамента и отмостки', 'цементная и полусухая стяжка', 'кладочный раствор', 'детские песочницы'] },
  { id: 'snd_washed_fine', name: 'Песок мытый мелкий', short: 'Мытый мелкий', href: MY, anchor: 'melkij',
    use: 'Штукатурка, кладка кирпича, затирка',
    uses: ['штукатурный раствор', 'кладка облицовочного кирпича', 'тонкая стяжка и затирка'] },
];
export const sandPrice = (id: string) => priceOf(id);

// «Typical» passport values (drafts, gap snd-specs). Limits per class from ГОСТ 8736-2025 Table 4; Мк and density = market ranges.
export const quarrySpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 8736-2025, песок природный'],
  ['Класс', 'II'],
  ['Модуль крупности (Мк)', '1,5–2,2: мелкий или средний'],
  ['Пылевидные и глинистые частицы', 'до 3–5 %'],
  ['Глина в комках', 'до 0,5 %'],
  ['Насыпная плотность', `${sandDRange} т/м³`],
  ['Коэффициент фильтрации', '1–5 м/сут'],
  ['Класс радиоактивности', '1, без ограничений (ГОСТ 30108)'],
];
export const washedSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 8736-2025, песок природный'],
  ['Класс', 'I'],
  ['Модуль крупности (Мк)', 'обычный 2,0–2,5 (средний), мелкий 1,5–2,0'],
  ['Пылевидные и глинистые частицы', 'до 2 % (мелкий — до 3 %)'],
  ['Глина в комках', 'до 0,25 % (мелкий — до 0,35 %)'],
  ['Насыпная плотность', `${sandDRange} т/м³`],
  ['Коэффициент фильтрации', '5–10 м/сут'],
  ['Класс радиоактивности', '1, без ограничений (ГОСТ 30108)'],
];

// ГОСТ 8736-2025 reference (checked): groups by Мк and the class I / II limits (% по массе, не более).
export const gostGroups: [string, string, string][] = [
  ['Повышенной крупности', 'св. 3,0 до 3,5', 'I, II'],
  ['Крупный', 'св. 2,5 до 3,0', 'I, II'],
  ['Средний', 'св. 2,0 до 2,5', 'I, II'],
  ['Мелкий', 'св. 1,5 до 2,0', 'I, II'],
  ['Очень мелкий', 'св. 1,0 до 1,5', 'II'],
  ['Тонкий и очень тонкий', 'до 1,0', 'II'],
];
export const gostLimits: [string, string, string][] = [
  ['Класс I: крупный, средний', '2', '0,25'],
  ['Класс I: мелкий', '3', '0,35'],
  ['Класс II: крупный, средний', '3', '0,5'],
  ['Класс II: мелкий, очень мелкий', '5', '0,5'],
  ['Класс II: тонкий, очень тонкий', '10', '1,0'],
];

// «Какой песок для чего» (brief pesok.md §5.5): task → sand → why.
export const sandChoose: [string, string, string][] = [
  ['Подушка под фундамент, отмостку', 'карьерный', 'Слой 20–30 см с трамбовкой, глина в песке не мешает'],
  ['Засыпка траншей, котлована, пазух фундамента', 'карьерный', 'Самый недорогой, хорошо уплотняется'],
  ['Подъём и выравнивание участка', 'карьерный', 'Сверху — плодородный грунт 10–20 см'],
  ['Основание под тротуарную плитку и дорожки', 'карьерный', 'Слой 5–10 см по щебню'],
  ['Бетон для фундамента и отмостки', 'мытый', 'Глина и пыль снижают прочность бетона'],
  ['Стяжка пола', 'мытый', 'Стяжка без трещин и пыли'],
  ['Кладочный раствор, штукатурка', 'мытый мелкий', 'Мелкие зёрна — ровный шов и гладкая поверхность'],
  ['Детская песочница', 'мытый', 'Чистый, без глины, не пачкает'],
];

// Trucks for the «цена машины» tables: 3- / 4-axle loads are drafts (gap lm-truck); «машина 20 м³» (query «20 кубов», «камаз»)
// is ≈ 30 т of sand = the largest trip, so it merges with the тонар row instead of repeating it.
export const cube20T = Math.round(20 * sandDensity);
export const sandTrips = () => {
  const rows = trucksT.map(x => ({ ...x, pre: x.draft ? '' : 'до ' }));
  const big = rows.find(x => !x.draft && x.t === cube20T);
  if (big) big.name = `${big.name} или машина 20 м³`;
  else rows.push({ name: 'Машина 20 м³', t: cube20T, draft: false, pre: '≈ ' });
  return rows.map(x => ({ ...x, m3: Math.round(x.t / sandDensity) })).sort((a, b) => a.t - b.t);
};
