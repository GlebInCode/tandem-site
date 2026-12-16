// Data for the recycled crushed stone page /nerudnye-materialy/shcheben/vtorichnyj/ (brief docs/pages/briefs/shcheben-vtorichnyj.md, D-160).
// Prices only from prices.ts (D-46): catalog group shchebenRecycled, now one row gr_recycled with price null → «по запросу» (ASK, gap recycled-price).
// Everything below is a typical market value, not client data (client gave no price, fractions or passport; gaps recycled-*): move a number to
// docs/project/prices.md → prices.ts once confirmed and delete it here.
import { catalog, groupMin, groupFrom } from './prices';
import { SH, GR, GV, rocks, type Rock } from './shcheben';

export const RC = `${SH}vtorichnyj/`;
export const rcGroup = catalog.find(g => g.id === 'shchebenRecycled')!;

// Bulk density, т/м³ (typical, lighter than natural stone: concrete is more porous). Brief §7.8, gap recycled-docs.
export const rcDensity = 1.275;
export const rcDRange = '1,25–1,3';
// Compaction reserve under a road layer: «примерно на четверть» (brief §7.8, gap recycled-docs).
export const rcReserve = 1.25;

// Typical specs (brief §7.9): the market range, passport is not published (D-135).
export const rcSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 32495-2013'],
  ['Марка по дробимости', 'М300–М600'],
  ['Морозостойкость', 'до F100'],
  ['Насыпная плотность', `${rcDRange} т/м³`],
  ['Лещадность', '20–25 %'],
];

// Fractions are cards with anchors (brief §7.5); price of a card = the group row with the same fraction when /ts-price adds it.
export const rcFractions = [
  { anchor: '5-20', label: '5–20 мм', use: 'Подсыпка под дорожки и отмостку, подбетонка, заполнение между крупным камнем.' },
  { anchor: '20-40', label: '20–40 мм', use: 'Основная: дороги к дому и на участке, площадки, стоянки для легковых машин.' },
  { anchor: '40-70', label: '40–70 мм', use: 'Нижний слой дороги, отсыпка мокрых и слабых грунтов, временные дороги для техники.' },
] as const;
const key = (frac: string) => frac.replace(/ мм$/, '').replace(/–/g, '-');
export const rcFractionPrice = (anchor: string) => rcGroup.rows.find(r => r.frac && key(r.frac) === anchor)?.price ?? null;

// Where it fits and where natural stone is better (brief §7.6; limits as the market sellers state them).
export const rcFits = [
  'Подъездные и временные дороги',
  'Дорога на участок',
  'Площадки и стоянки для легковых машин',
  'Нижний слой основания под асфальт или плитку',
  'Обратная засыпка',
  'Подсыпка и выравнивание участка',
  'Укрепление обочин',
];
export type RcLimit = { what: string; why?: string; alts: [name: string, href: string][] };
export const rcLimits: RcLimit[] = [
  { what: 'Фундамент жилого дома и бетон для несущих конструкций', alts: [['гранитный щебень', GR]] },
  { what: 'Дренаж', why: 'во вторичном больше мелочи и пыли, со временем он заиливается', alts: [['гранитный', GR], ['гравийный', GV]] },
  { what: 'Верхний декоративный слой', why: 'серый цвет, видны куски кирпича и раствора', alts: [['гранитный щебень', GR]] },
  { what: 'Дороги под постоянные грузовики', alts: [['гранитный щебень', GR], ['ЩПС', '/nerudnye-materialy/shchps/']] },
];

// Comparison table (brief §7.7): the three natural rocks from shcheben.ts plus a recycled entry.
export type CmpCol = Pick<Rock, 'short' | 'strength' | 'frost' | 'dRange'> & { id: string; where: string };
export const rcCol: CmpCol = { id: 'shchebenRecycled', short: 'Вторичный', strength: 'М300–М600', frost: 'до F100', dRange: rcDRange, where: 'дороги, площадки, отсыпка' };
const where: Record<Rock['id'], string> = { shchebenGranite: 'бетон, нагруженные дороги', shchebenGravel: 'бетон дома, дренаж', shchebenLimestone: 'отсыпка дорог и площадок' };
export const cmpCols: CmpCol[] = [...rocks.map(r => ({ id: r.id, short: r.short, strength: r.strength, frost: r.frost, dRange: r.dRange, where: where[r.id] })), rcCol];
export const colFrom = (id: string) => id === 'shchebenRecycled' ? groupFrom(id) : groupMin(id);
