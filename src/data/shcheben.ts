// Data for the crushed stone pages: category /nerudnye-materialy/shcheben/, limestone, gravel and granite type pages and their sub-pages
// (briefs docs/pages/briefs/shcheben-category.md, shcheben-izvestnyak.md, shcheben-gravij.md, shcheben-granit.md; D-112). Prices only from prices.ts (D-46).
// Densities and specs below are typical values; passport not published (client 2026-12-09). Truck loads are client facts from
// prices.ts. When a number is confirmed, move it to docs/project/prices.md → prices.ts and delete it here.
import { catalog, N, S } from './prices';

export const SH = '/nerudnye-materialy/shcheben/';
export const LM = `${SH}izvestnyakovyj/`;
export const GV = `${SH}gravijnyj/`;
export const GR = `${SH}granitnyj/`;

export const priceOf = (id: string) => catalog.flatMap(g => g.rows).find(r => r.id === id)!.price!;

// Rocks shown on the category: group id in the catalog, page, bulk density draft (т/м³, market reference), short use.
export type Rock = { id: 'shchebenGranite' | 'shchebenGravel' | 'shchebenLimestone'; short: string; name: string; href: string; density: number; dRange: string; use: string; strength: string; frost: string };
export const rocks: Rock[] = [
  { id: 'shchebenGranite', short: 'Гранит', name: 'Гранитный', href: `${SH}granitnyj/`, density: 1.4, dRange: '1,35–1,45', strength: 'М1200–М1400', frost: 'F300–F400',
    use: 'Самый прочный. Бетон для фундаментов и перекрытий, дороги под грузовики' },
  { id: 'shchebenGravel', short: 'Гравий', name: 'Гравийный', href: `${SH}gravijnyj/`, density: 1.4, dRange: '1,35–1,45', strength: 'М800–М1000', frost: 'F150–F200',
    use: 'Дешевле гранитного. Бетон для частного дома, подсыпка, дренаж' },
  { id: 'shchebenLimestone', short: 'Известняк', name: 'Известняковый', href: LM, density: 1.3, dRange: '1,25–1,35', strength: 'М400–М800', frost: 'F50–F150',
    use: 'Самый недорогой. Отсыпка дорог, площадок и парковок, засыпка ям' },
];
export const rock = (id: Rock['id']) => rocks.find(r => r.id === id)!;

// Fraction × rock matrix for the category: lowest «от» price per fraction label and rock.
export type FracRow = { frac: string; key: string; cells: (number | null)[] };
export function fractionMatrix(): FracRow[] {
  const map = new Map<string, (number | null)[]>();
  rocks.forEach((r, i) => {
    for (const row of catalog.find(g => g.id === r.id)!.rows) {
      if (!row.frac || row.price === null) continue;
      const cells = map.get(row.frac) ?? rocks.map(() => null);
      cells[i] = cells[i] === null ? row.price : Math.min(cells[i]!, row.price);
      map.set(row.frac, cells);
    }
  });
  return [...map.entries()]
    .map(([frac, cells]) => ({ frac, key: frac.replace(/ мм$/, '').replace(/–/g, '-').replace(/[^0-9-]+/g, '_'), cells }))
    .sort((a, b) => parseInt(a.frac) - parseInt(b.frac) || a.frac.localeCompare(b.frac));
}

// Limestone fractions with prices; other fractions and отсев are to order, price on request (client 2026-12-09).
export const lmFractions = [
  { id: 'lm5_20', frac: '5-20', label: '5–20 мм', anchor: '5-20',
    use: 'Бетон для дорожек, отмостки и подготовки под фундамент, расклинцовка верхнего слоя дороги',
    uses: ['бетон до М200: дорожки, отмостка, подготовка', 'расклинцовка: заполняет щели в слое 20–40', 'верхний слой дорожек и площадок'] },
  { id: 'lm20_40', frac: '20-40', label: '20–40 мм', anchor: '20-40',
    use: 'Подсыпка дорог и площадок, парковки, основание под фундамент, дренаж',
    uses: ['основной слой дороги к дому и площадки', 'парковка и разворотная площадка', 'подушка под ленточный фундамент и плиту', 'дренаж и засыпка траншей'] },
  { id: 'lm40_70', frac: '40-70', label: '40–70 мм', anchor: '40-70',
    use: 'Нижний слой дорог, засыпка ям и котлованов, укрепление въездов, габионы',
    uses: ['нижний несущий слой дороги', 'засыпка ям, котлованов, болотистых мест', 'укрепление въезда на участок', 'габионы и откосы'] },
] as const;

// Limestone passport values: typical values; passport not published (client 2026-12-09).
export const lmSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 8267-93'],
  ['Марка по дробимости', 'М400–М800'],
  ['Лещадность', 'до 15–25 %, группа II–III'],
  ['Морозостойкость', 'F50–F150'],
  ['Насыпная плотность', '1,25–1,35 т/м³'],
  ['Класс радиоактивности', '1, без ограничений'],
];

// Gravel fractions (D-114, brief shcheben-gravij.md): three with prices; 5-20 and 20-40 have own sub-pages, 40-70 is an anchor.
// 3-10, 5-10, 10-20 are to order, price on request (client 2026-12-09).
export const gvFractions = [
  { id: 'gv5_20', frac: '5-20', label: '5–20 мм', anchor: '5-20', page: true,
    use: 'Бетон для фундамента частного дома, стяжки и отмостки, дорожки',
    uses: ['бетон М200–М300: фундамент дома, стяжка, отмостка', 'дорожки и верхний слой площадок', 'расклинцовка слоя 20–40', 'дренаж вокруг трубы'] },
  { id: 'gv20_40', frac: '20-40', label: '20–40 мм', anchor: '20-40', page: true,
    use: 'Основание дорог и площадок, подушка под фундамент, дренаж',
    uses: ['основной слой дороги и площадки', 'подушка под фундамент и плиту', 'дренажные траншеи и колодцы', 'бетон для массивных конструкций'] },
  { id: 'gv40_70', frac: '40-70', label: '40–70 мм', anchor: '40-70', page: false,
    use: 'Нижний слой дорог, засыпка ям, дренаж, габионы',
    uses: ['нижний несущий слой дороги', 'засыпка ям и сырых мест', 'дренаж и ливнёвки', 'габионы и откосы'] },
] as const;

// Gravel passport values: typical values; passport not published (client 2026-12-09); washed or regular is written on the pages.
export const gvSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 8267-93'],
  ['Марка по дробимости', 'М800–М1000'],
  ['Лещадность', 'до 15–25 %, группа II–III'],
  ['Морозостойкость', 'F150–F200'],
  ['Насыпная плотность', '1,35–1,45 т/м³'],
  ['Класс радиоактивности', '1, без ограничений'],
];

// Granite fractions (D-157, brief shcheben-granit.md §7): 5-20 and 20-40 have own sub-pages, 40-70, 5-10 and 10-20 are anchored blocks.
// ids = every price-list row of the fraction (colour, group and quarry variants); the card shows the lowest «от».
export const grFractions = [
  { ids: ['gr5_20_2', 'gr5_20_3'], frac: '5-20', label: '5–20 мм', anchor: '5-20', page: true,
    use: 'Бетон М300 и выше для фундаментов, перекрытий и отмостки',
    uses: ['бетон М300–М400: фундаменты, перекрытия, отмостка', 'площадки под технику и стяжки в слой от 5 см', 'верхний слой дороги и расклинцовка слоя 20–40', 'обсыпка дренажа в геотекстиле'] },
  { ids: ['gr20_40g', 'gr20_40p', 'gr20_40t'], frac: '20-40', label: '20–40 мм', anchor: '20-40', page: true,
    use: 'Основание дорог и площадок под грузовики, подушка под фундамент, дренаж',
    uses: ['основание дорог и площадок под грузовики', 'подушка под фундамент и плиту', 'дренаж и засыпка траншей', 'бетон для массивных конструкций'] },
  { ids: ['gr40_70'], frac: '40-70', label: '40–70 мм', anchor: '40-70', page: false,
    use: 'Нижний слой дорог, засыпка, габионы',
    uses: ['нижний несущий слой дороги', 'засыпка ям и котлованов', 'габионы и откосы'] },
  { ids: ['gr5_10p', 'gr5_10g'], frac: '5-10', label: '5–10 мм', anchor: '5-10', page: false,
    use: 'Бетон для тонких конструкций, плитка, дорожки, декоративная отсыпка',
    uses: ['бетон для тонких конструкций и ЖБИ', 'основание под плитку и дорожки', 'декоративная отсыпка (розовый и серый)'] },
  { ids: ['gr10_20'], frac: '10-20', label: '10–20 мм', anchor: '10-20', page: false,
    use: 'Бетон, ЖБИ, верхний слой дорог',
    uses: ['бетон и железобетонные изделия', 'верхний слой дорог', 'стяжки и площадки'] },
] as const;
export const grFrom = (f: { ids: readonly string[] }) => Math.min(...f.ids.map(priceOf));

// Granite passport values: typical values; passport not published (client 2026-12-09, D-135); group of flakiness as in the price list (Q23 declined).
export const grSpecs = (): [string, string][] => { const g = rock('shchebenGranite'); return [
  ['Стандарт', 'ГОСТ 8267-93'],
  ['Марка по дробимости', g.strength],
  ['Морозостойкость', g.frost],
  ['Насыпная плотность', `${g.dRange} т/м³`],
  ['Класс радиоактивности', 'I'],
  ['Группа по лещадности', 'I, II или III: указана в строке прайса'],
]; };

// «Цена машины» rows: the 20 м³ truck (load per material, prices.md) and the тонар («от», prices.md `tonarMinT`).
export type Truck = { name: string; t: number; pre: string; body: boolean };
export const trucks = (load: number): Truck[] => [
  { name: `Машина ${S.matTruckM3} м³`, t: load, pre: '≈ ', body: true },
  { name: 'Тонар', t: N.tonarMinT, pre: 'от ', body: false },
];
export const trucksT = trucks(N.truck20Shcheben);

const dec = (n: number) => String(n).replace('.', ',');
export const fmt1 = (n: number) => dec(Math.round(n * 10) / 10);
// ₽ per m³ from ₽ per tonne and density, rounded to 10 ₽.
export const perM3 = (perT: number, density: number) => Math.round(perT * density / 10) * 10;

// Delivery tiles every crushed-stone page states (Delivery.astro): bold value, grey label; the words of the former «Доставка» rows.
export const deliveryTiles = [
  { b: `${N.matMinT}\u00a0т`, t: 'минимальный заказ' },
  { b: 'Есть пропуск', t: 'Москва и центр' },
  { b: 'День в день', t: 'срок' },
  { b: 'Самовывоза нет', t: 'только доставка' },
];

// Trust strip items (Trust.astro, D-168 stage 5): each one is a fact the crushed-stone pages already state (hero facts, delivery rows, documents, FAQ).
export const trust = {
  direct: { icon: 'pile', b: 'Прямые поставки', t: 'с карьеров' },
  trucks: { icon: 'truck', b: 'Свои самосвалы', t: '3- и 4-осные, тонары' },
  cars: { icon: 'truck', b: 'Свои машины', t: 'самосвалы и тонары' },
  carsFr: { icon: 'truck', b: 'Самосвалы', t: `машина ${S.matTruckM3}\u00a0м³, тонары от ${N.tonarMinT}\u00a0т` },
  day: { icon: 'calendar', b: 'Доставка', t: 'день в день' },
  gost: { icon: 'shield', b: 'ГОСТ 8267-93', t: 'паспорт качества по запросу' },
  nds: { icon: 'receipt', b: 'Цены с НДС', t: 'договор и документы' },
};
