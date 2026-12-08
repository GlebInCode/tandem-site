// Data for the crushed stone pages: category /nerudnye-materialy/shcheben/, limestone type page and its 20-40 sub-page
// (briefs docs/pages/briefs/shcheben-category.md, shcheben-izvestnyak.md; D-112). Prices only from prices.ts (D-46).
// Densities, specs and truck loads below are market norms (drafts) shown inside <Gap> marks until the client answers
// (gaps lm-specs, lm-truck). When a number is confirmed, move it to docs/project/prices.md → prices.ts and delete it here.
import { catalog, N } from './prices';

export const SH = '/nerudnye-materialy/shcheben/';
export const LM = `${SH}izvestnyakovyj/`;

export const priceOf = (id: string) => catalog.flatMap(g => g.rows).find(r => r.id === id)!.price!;

// Rocks shown on the category: group id in the catalog, page, bulk density draft (т/м³, market reference), short use.
export type Rock = { id: 'shchebenGranite' | 'shchebenGravel' | 'shchebenLimestone'; short: string; name: string; href: string; density: number; dRange: string; use: string; strength: string; frost: string };
export const rocks: Rock[] = [
  { id: 'shchebenGranite', short: 'Гранит', name: 'Гранитный', href: `${SH}granitnyj/`, density: 1.4, dRange: '1,35–1,45', strength: 'М1200–М1400', frost: 'F300–F400',
    use: 'Самый прочный. Бетон для фундаментов и перекрытий, дороги под грузовики' },
  { id: 'shchebenGravel', short: 'Гравий', name: 'Гравийный', href: `${SH}gravijnyj/`, density: 1.4, dRange: '1,35–1,45', strength: 'М800–М1000', frost: 'F150–F300',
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

// Limestone fractions (client sells three; other fractions asked in gap lm-fractions).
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

// Limestone passport values: market ranges (draft) until the client sends the passport (gap lm-specs).
export const lmSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 8267-93'],
  ['Марка по дробимости', 'М400–М800'],
  ['Лещадность', 'до 15–25 %, группа II–III'],
  ['Морозостойкость', 'F50–F150'],
  ['Насыпная плотность', '1,25–1,35 т/м³'],
  ['Класс радиоактивности', '1, без ограничений'],
];

// Tonnes per dump truck (draft, gap lm-truck): 3-axle and 4-axle trucks; the largest trip is N.matTripMax (prices.ts).
export const trucksT = [
  { name: 'Самосвал 3-осный', t: 15, draft: true },
  { name: 'Самосвал 4-осный', t: 25, draft: true },
  { name: 'Тонар', t: N.matTripMax, draft: false },
];

const dec = (n: number) => String(n).replace('.', ',');
export const fmt1 = (n: number) => dec(Math.round(n * 10) / 10);
// ₽ per m³ from ₽ per tonne and density, rounded to 10 ₽.
export const perM3 = (perT: number, density: number) => Math.round(perT * density / 10) * 10;
