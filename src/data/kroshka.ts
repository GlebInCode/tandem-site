// Data for the asphalt crumb page /nerudnye-materialy/asfaltnaya-kroshka/ (brief docs/pages/briefs/asfaltnaya-kroshka.md;
// D-118 / D-119). Price only from prices.ts (D-46): catalog row asph, per tonne (client 2026-12-09).
// Compaction factor, specs and layer norms are typical market values (competitor teardown
// research/materials-2026-12/asfaltnaya-kroshka/competitor-pages-2026-12-08.md); passport not published (client 2026-12-09). Density and truck load come from the client (prices.ts). When a number is confirmed, move it to docs/project/prices.md → prices.ts and delete it here.
import { priceOf, trucks } from './shcheben';
import { N, S } from './prices';

export const KR = '/nerudnye-materialy/asfaltnaya-kroshka/';
export const crumbPrice = () => priceOf('asph');
// Kinds on sale, one price (client 2026-12-09, 3.1.2).
export const crumbKinds = 'после фрезы и дроблёная, фракции 0–20, 5–20 и 20–40 мм, а также асфальтный бой';

// Bulk density, loose: the client's figure — a 20 м³ truck carries ≈ 18 т (prices.md, 2026-12-09). Compaction factor draft:
// эко-щебень 1,5, ecomostorf «0,15 м³ на 1 м²» at 10 см = 1,5; laying contractors 1,25–1,3 → 1,3 (middle of the honest range).
export const crumbDensity = N.truck20Crumb / S.matTruckM3;
export const crumbDRange = String(crumbDensity).replace('.', ',');
export const crumbDNote = `по нашим машинам: ${S.matTruckM3} м³ ≈ ${N.truck20Crumb} т`;
export const crumbK = 1.3;
export const crumbKRange = '1,25–1,5';

// Specs: typical values; passport not published (client 2026-12-09).
export const crumbSpecs: [string, string][] = [
  ['Что это', 'срезка старого асфальтобетона дорожной фрезой или дроблёный асфальт'],
  ['Фракция', '0–20, 5–20, 20–40 мм'],
  ['Битум в составе', '3–7 %'],
  ['Насыпная плотность', `≈ ${crumbDRange} т/м³ (${crumbDNote})`],
  ['Коэффициент уплотнения', crumbKRange],
  ['Стандарт', 'ГОСТ Р 55052-2012 — гранулят старого асфальтобетона'],
];

// Uses (brief §7.4) with the usual compacted layer.
export const crumbUses: [string, string][] = [
  ['Дорога в СНТ и к даче', 'Слой 10–15 см по щебёночному основанию. Держит легковые машины и сезонную технику.'],
  ['Парковка и площадка у дома', 'Слой 10–15 см, пролить эмульсией. После укатки почти не пылит.'],
  ['Подъезд к складу, временная дорога', 'Два слоя по 8–10 см для грузовиков на стройке и у ангара.'],
  ['Отсыпка обочин и ремонт ям', 'Засыпка ям и колеи на грунтовке, обочины у асфальта.'],
  ['Основание под асфальт', 'Слой под будущий асфальт на подъездах и площадках.'],
];

// Layer table for «Как уложить» (market norms, asfaltsneg / эко-щебень; [hyp] market values).
// U+00A0 after «по» and before «см» (lesson hanging-preposition / nbsp-plain-space): «по» never ends a line in the 2-column cells; U+2060 around the dash of a range keeps «20–30» in one piece.
export const crumbLayers: [string, string, string][] = [
  ['Садовая дорожка', '5\u2060–\u20607\u00a0см', 'песок 10\u00a0см'],
  ['Подъезд и парковка для легковых', '10\u2060–\u206015\u00a0см', 'щебень 20-40, 15\u00a0см'],
  ['Дорога для грузовиков', '2 слоя по\u00a08\u2060–\u206010\u00a0см', 'щебень 20-40, 20\u2060–\u206030\u00a0см'],
];

// Worked examples for «сколько нужно» (brief §7.5): compacted volume × k = loose volume → tonnes by density.
export const crumbExamples = [
  { what: 'Дорога на даче 3 × 50 м, слой 10 см', m3: 3 * 50 * 0.1 },
  { what: 'Парковка 10 × 12 м, слой 15 см', m3: 10 * 12 * 0.15 },
].map(e => { const loose = Math.round(e.m3 * crumbK * 10) / 10; return { ...e, loose, t: Math.round(loose * crumbDensity) }; });

// Trucks for «цена машины»: client load for the 20 м³ truck, тонар volume from the density.
export const crumbTrips = () => trucks(N.truck20Crumb).map(x => ({ ...x, m3: x.body ? null : Math.round(x.t / crumbDensity) }));
