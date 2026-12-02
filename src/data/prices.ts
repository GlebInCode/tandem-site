// Mirror of docs/project/prices.md — the single source of truth for prices and sizes (D-46).
// Change the doc first, then the numbers here (keys = the doc's ID column). Never type a price or size in .astro files.
export const pricesDate = '1 ноября 2026';

// ₽, all «от». Materials per tonne, waste per trip, soil per m³.
export const P = {
  sandQuarry: 600, sandWashed: 1100, gravelGranite: 2900, gravelGravel: 2600, gravelLimestone: 1900, pgs: 1450, screening: 1250,
  gazel: 8000, container8: 9000, container20: 28000, container27: 32000, dump20: 20000, dump30: 30000,
  soil: 900, parking: 5000,
} as const;

// Vehicle and container sizes, m³.
export const S = { gazel: 12, container8: 8, container20: 20, container27: 27, dump20: 20, dump30: 30 } as const;

// 12000 → «12 000» with a no-break space.
export const rub = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const t = (n: number) => `${rub(n)} ₽/т`;
const r = (n: number) => `${rub(n)} ₽`;

type Row = { name: string; price: string; href?: string; note?: string; draw?: string };

const G = '/nerudnye-materialy/', W = '/vyvoz-musora/';
const container8Href = `${W}kontejner-8-m3/`, bigContainerHref = `${W}kontejner-20-27-m3/`;

export const materials: Row[] = [
  { name: 'Щебень гранитный', note: '5–20, 20–40, 40–70 мм', price: t(P.gravelGranite), href: `${G}shcheben/granitnyj/` },
  { name: 'Щебень гравийный', note: '5–20, 20–40, 40–70 мм', price: t(P.gravelGravel), href: `${G}shcheben/gravijnyj/` },
  { name: 'Щебень известняковый', note: '5–20, 20–40, 40–70 мм', price: t(P.gravelLimestone), href: `${G}shcheben/izvestnyakovyj/` },
  { name: 'Песок карьерный', price: t(P.sandQuarry), href: `${G}pesok/karernyj/` },
  { name: 'Песок мытый', price: t(P.sandWashed), href: `${G}pesok/mytyj/` },
  { name: 'ПГС', note: '30%, обогащённая 50%', price: t(P.pgs), href: `${G}pgs/` },
  { name: 'Отсев', price: t(P.screening), href: `${G}otsev/` },
];

// Order: Gazelle, containers, dump trucks (client, 2026-12-01).
export const vehicles: Row[] = [
  { name: 'Газель', note: `кузов до ${S.gazel} м³`, price: r(P.gazel), href: `${W}gazel/`, draw: 'gazelle' },
  { name: `Контейнер ${S.container8}\u00a0м³`, price: r(P.container8), href: container8Href, draw: 'skip-8' },
  { name: `Контейнер ${S.container20}\u00a0м³`, price: r(P.container20), href: bigContainerHref, draw: 'container-20' },
  { name: `Контейнер ${S.container27}\u00a0м³`, price: r(P.container27), href: bigContainerHref, draw: 'container-27' },
  { name: `Самосвал ${S.dump20}\u00a0м³`, price: r(P.dump20), draw: 'dump-truck-debris' },
  { name: `Самосвал ${S.dump30}\u00a0м³`, price: r(P.dump30), draw: 'dump-truck-30' },
];

// Lowest prices for «от …» labels.
export const minMaterial = Math.min(P.sandQuarry, P.sandWashed, P.gravelGranite, P.gravelGravel, P.gravelLimestone, P.pgs, P.screening);
export const minWaste = Math.min(P.gazel, P.container8, P.container20, P.container27, P.dump20, P.dump30);
const minGravel = Math.min(P.gravelGranite, P.gravelGravel, P.gravelLimestone);

// First screen card: two groups, units in the group title.
export const heroGroups: { title: string; rows: Row[] }[] = [
  { title: 'Нерудные материалы, за тонну', rows: [
    { name: 'Песок карьерный', price: t(P.sandQuarry), href: `${G}pesok/karernyj/` },
    { name: 'Щебень', price: t(minGravel), href: `${G}shcheben/` },
    { name: 'ПГС', price: t(P.pgs), href: `${G}pgs/` },
  ]},
  { title: 'Вывоз мусора, за рейс', rows: [
    { name: `Газель, до ${S.gazel} м³`, price: r(P.gazel), href: `${W}gazel/` },
    { name: `Контейнер ${S.container8}\u00a0м³`, price: r(P.container8), href: container8Href },
    { name: 'Грунт', price: `${rub(P.soil)} ₽/м³`, href: '/vyvoz-grunta/' },
  ]},
];
