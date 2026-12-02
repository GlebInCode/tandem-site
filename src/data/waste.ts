// Shared data for waste-type pages (template docs/pages/waste-type.md): the ways to remove waste, compared on every
// type page («8 м³ или другое?») and linked in «Другие способы». Prices and sizes come from prices.ts only (D-46).
import { P, S, rub, wasteHref } from './prices';

export type WasteWayId = 'gazel' | 'container8' | 'container20' | 'container27' | 'dump';
export type WasteWay = {
  id: WasteWayId;
  name: string;    // row / card title
  size: string;    // volume label
  price: string;   // «от … ₽»
  href?: string;   // own page (dump trucks have none: hub block)
  when: string;    // when to choose it, one sentence
  draw: string;    // line drawing (data/drawings.ts)
};

const nb = ' ';
export const wasteWays: WasteWay[] = [
  { id: 'gazel', name: 'Газель', size: `до ${S.gazel}${nb}м³`, price: `от ${rub(P.gazel)} ₽`, href: wasteHref.gazel, draw: 'gazelle',
    when: 'Мусор в мешках после ремонта квартиры, вынос с этажа, узкий двор. Грузим и увозим за одну поездку.' },
  { id: 'container8', name: `Контейнер ${S.container8}${nb}м³`, size: `${S.container8}${nb}м³`, price: `от ${rub(P.container8)} ₽`, href: wasteHref.container8, draw: 'skip-8',
    when: 'Ремонт дома или дачи, расчистка сарая: бункер стоит у объекта, вы заполняете его сами.' },
  { id: 'container20', name: `Контейнер ${S.container20}${nb}м³`, size: `${S.container20}${nb}м³`, price: `от ${rub(P.container20)} ₽`, href: wasteHref.container20, draw: 'container-20',
    when: `Стройка и демонтаж: больше ${S.container8} м³ мусора или тяжёлый бой бетона и кирпича.` },
  { id: 'container27', name: `Контейнер ${S.container27}${nb}м³`, size: `${S.container27}${nb}м³`, price: `от ${rub(P.container27)} ₽`, href: wasteHref.container27, draw: 'container-27',
    when: 'Много лёгкого объёмного мусора: дерево, мебель, расчистка участка.' },
  { id: 'dump', name: 'Самосвал', size: `${S.dump20}–${S.dump30}${nb}м³`, price: `от ${rub(P.dump20)} ₽`, href: '/vyvoz-musora/#ceny', draw: 'dump-truck-debris',
    when: 'Большой разовый объём с погрузкой экскаватором: остатки после сноса, бой бетона.' },
];

export const wasteWay = (id: WasteWayId) => wasteWays.find(w => w.id === id)!;

// Drafts shown inside <Gap> marks until the client answers (market norm from the page briefs, [hyp]).
// When the client confirms a number, move it to docs/project/prices.md → prices.ts and delete it here.
export const wasteDrafts = {
  container8: { dims: '≈ 3,4 × 1,9 × 1,4 м', tonnes: 'до 5 т', extraDay: 'от 1 000 ₽ в сутки' },
} as const;

// Typical bag volume: 1 м³ ≈ 15–20 строительных мешков по 50–60 л (D-50 estimate).
export const bagsPerM3 = [15, 20] as const;
