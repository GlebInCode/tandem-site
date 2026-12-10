// Data for the crushed stone pages: category /nerudnye-materialy/shcheben/, limestone type page and its 20-40 sub-page
// (briefs docs/pages/briefs/shcheben-category.md, shcheben-izvestnyak.md; D-112). Prices only from prices.ts (D-46).
// Densities and specs below are typical values; passport not published (client 2026-12-09). Truck loads are client facts from
// prices.ts. When a number is confirmed, move it to docs/project/prices.md → prices.ts and delete it here.
import { catalog, N, S } from './prices';

export const SH = '/nerudnye-materialy/shcheben/';
export const LM = `${SH}izvestnyakovyj/`;
export const GV = `${SH}gravijnyj/`;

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
