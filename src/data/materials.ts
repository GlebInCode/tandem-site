// Shared data of the material pages (stage 5, D-168): delivery tiles and trust-strip items. Every item is a fact the pages already state
// (hero facts, delivery rows, documents, FAQ); nothing here is new. Numbers come from prices.ts.
import { N, S } from './prices';

const nb = ' ';

// Delivery tiles every material page states (Delivery.astro): bold value, grey label; the words of the former «Доставка» rows.
// Six tiles fill three columns (and two on phones). fleet = the page also names the machines («3- и 4-осные самосвалы, тонары»): it joins the first tile.
// Soil pages sell by the cube: their minimum order is in m³ (min), the rest is the same.
export function deliveryTiles(opts: { fleet?: boolean; minM3?: boolean } = {}) {
  const { fleet = false, minM3 = false } = opts;
  return [
    { b: `Машина ${S.matTruckM3}${nb}м³`, t: fleet ? `за рейс · 3-${nb}и${nb}4-осные самосвалы, тонары` : 'за рейс' },
    { b: `Тонар от ${N.tonarMinT}${nb}т`, t: 'за рейс' },
    { b: minM3 ? `${N.matMinM3}${nb}м³` : `${N.matMinT}${nb}т`, t: 'минимальный заказ' },
    { b: 'Есть пропуск', t: 'Москва и центр' },
    { b: 'День в день', t: 'срок' },
    { b: 'Самовывоза нет', t: 'только доставка' },
  ];
}

// Trust strip items (Trust.astro): icon from the sprite, bold line, grey line.
export const trust = {
  direct: { icon: 'pile', b: 'Прямые поставки', t: 'с карьеров' },
  trucks: { icon: 'truck', b: 'Свои самосвалы', t: '3- и 4-осные, тонары' },
  cars: { icon: 'truck', b: 'Свои машины', t: 'самосвалы и тонары' },
  carsFr: { icon: 'truck', b: 'Самосвалы', t: `машина ${S.matTruckM3}${nb}м³, тонары от ${N.tonarMinT}${nb}т` },
  day: { icon: 'calendar', b: 'Доставка', t: 'день в день' },
  pass: { icon: 'pass', b: 'Есть пропуск', t: 'в Москву и центр' },
  gost: { icon: 'shield', b: 'ГОСТ 8267-93', t: 'паспорт качества по запросу' },
  gostSand: { icon: 'shield', b: 'ГОСТ 8736', t: 'паспорт качества по запросу' },
  gostOtsev: { icon: 'shield', b: 'ГОСТ 31424-2010', t: 'паспорт качества по запросу' },
  passport: { icon: 'certificate', b: 'Паспорт на партию', t: 'по запросу, с накладной' },
  passportQ: { icon: 'certificate', b: 'Паспорт качества', t: 'на каждую партию' },
  sieved: { icon: 'layers', b: 'Сеяный', t: 'без камней и корней' },
  nds: { icon: 'receipt', b: 'Цены с НДС', t: 'договор и документы' },
  ndsCash: { icon: 'receipt', b: 'Цены с НДС', t: 'безнал и закрывающие документы' },
  discount: { icon: 'discount', b: 'Скидка за объём', t: `от ${N.matDiscountT}${nb}т` },
  laying: { icon: 'road', b: 'Укладка', t: 'своей техникой' },
};
