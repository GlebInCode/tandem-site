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

// Full catalog (prices.md → «Full materials catalog»): groups = category pages, rows = price-list positions.
export type CatRow = { id: string; name: string; spec?: string; price: number; unit: 'т' | 'биг-бэг' };
export type CatGroup = { id: string; name: string; href: string; rows: CatRow[] };
export const catalog: CatGroup[] = [
  { id: 'shchebenGranite', name: 'Щебень гранитный', href: `${G}shcheben/granitnyj/`, rows: [
    { id: 'gr4_8', name: 'Гранитный щебень', spec: '4–8 мм', price: 3050, unit: 'т' },
    { id: 'gr5_10p', name: 'Гранитный щебень, розовый', spec: '5–10 мм', price: 3050, unit: 'т' },
    { id: 'gr5_10g', name: 'Гранитный щебень, серый', spec: '5–10 мм', price: 3050, unit: 'т' },
    { id: 'gr5_20_3', name: 'Гранитный щебень', spec: '5–20 мм · III группа', price: 3350, unit: 'т' },
    { id: 'gr5_20_2', name: 'Гранитный щебень, розовый / серый', spec: '5–20 мм · II группа', price: 3350, unit: 'т' },
    { id: 'gr8_16', name: 'Гранитный щебень', spec: '8–16 мм · I группа', price: 3550, unit: 'т' },
    { id: 'gr8_11', name: 'Гранитный щебень', spec: '8–11 мм', price: 3550, unit: 'т' },
    { id: 'gr10_20', name: 'Гранитный щебень', spec: '10–20 мм · I группа', price: 3500, unit: 'т' },
    { id: 'gr11_16', name: 'Гранитный щебень', spec: '11–16 мм', price: 3550, unit: 'т' },
    { id: 'gr16_31', name: 'Гранитный щебень', spec: '16–22 мм, 22–31 мм', price: 3350, unit: 'т' },
    { id: 'gr20_40t', name: 'Гранитный щебень', spec: '20–40 мм · Таммисуо', price: 2900, unit: 'т' },
    { id: 'gr20_40p', name: 'Гранитный щебень, розовый', spec: '20–40 мм', price: 2900, unit: 'т' },
    { id: 'gr20_40g', name: 'Гранитный щебень, серый', spec: '20–40 мм', price: 2900, unit: 'т' },
    { id: 'gr25_60', name: 'Гранитный щебень', spec: '25–60 мм', price: 2900, unit: 'т' },
    { id: 'gr40_70', name: 'Гранитный щебень', spec: '40–70 мм', price: 2900, unit: 'т' },
  ]},
  { id: 'shchebenGravel', name: 'Щебень гравийный', href: `${G}shcheben/gravijnyj/`, rows: [
    { id: 'gv5_20', name: 'Гравийный щебень', spec: '5–20 мм', price: 2600, unit: 'т' },
    { id: 'gv20_40', name: 'Гравийный щебень', spec: '20–40 мм', price: 2700, unit: 'т' },
    { id: 'gv40_70', name: 'Гравийный щебень', spec: '40–70 мм', price: 2700, unit: 'т' },
  ]},
  { id: 'shchebenLimestone', name: 'Щебень известняковый', href: `${G}shcheben/izvestnyakovyj/`, rows: [
    { id: 'lm5_20', name: 'Известняковый щебень', spec: '5–20 мм', price: 1900, unit: 'т' },
    { id: 'lm20_40', name: 'Известняковый щебень', spec: '20–40 мм', price: 2100, unit: 'т' },
    { id: 'lm40_70', name: 'Известняковый щебень', spec: '40–70 мм', price: 2050, unit: 'т' },
  ]},
  { id: 'otsev', name: 'Отсев', href: `${G}otsev/`, rows: [
    { id: 'ots_gray', name: 'Гранитный отсев, серый', spec: '0–5 мм', price: 2650, unit: 'т' },
    { id: 'ots_pink', name: 'Гранитный отсев, розовый', spec: '0–5 мм', price: 2550, unit: 'т' },
    { id: 'ots_gravel', name: 'Гравийный отсев', price: 1250, unit: 'т' },
  ]},
  { id: 'pesok', name: 'Песок', href: `${G}pesok/`, rows: [
    { id: 'snd_washed', name: 'Песок мытый', price: 1100, unit: 'т' },
    { id: 'snd_washed_fine', name: 'Песок мытый', spec: 'мелкий', price: 1150, unit: 'т' },
    { id: 'snd_quarry', name: 'Песок карьерный', price: 600, unit: 'т' },
  ]},
  { id: 'pgs', name: 'ПГС', href: `${G}pgs/`, rows: [
    { id: 'pgs30', name: 'Песчано-гравийная смесь (ПГС)', spec: '30%', price: 1450, unit: 'т' },
    { id: 'pgs50', name: 'Обогащённая ПГС', spec: '50%', price: 1850, unit: 'т' },
  ]},
  { id: 'shchps', name: 'ЩПС', href: `${G}shchps/`, rows: [
    { id: 'sps_gv45', name: 'ЩПС на гравии', spec: 'С4, С5', price: 1900, unit: 'т' },
    { id: 'sps_gv6', name: 'ЩПС на гравии', spec: 'С6', price: 1900, unit: 'т' },
    { id: 'sps_lm', name: 'ЩПС на известняке', spec: 'С4, С5, С7', price: 1900, unit: 'т' },
    { id: 'sps_gr', name: 'ЩПС на граните', price: 2750, unit: 'т' },
  ]},
  { id: 'asfalt', name: 'Асфальтная крошка', href: `${G}asfaltnaya-kroshka/`, rows: [
    { id: 'asph', name: 'Асфальтная крошка', price: 1650, unit: 'т' },
  ]},
  { id: 'sol', name: 'Техническая соль', href: `${G}tehnicheskaya-sol/`, rows: [
    { id: 'salt_plain', name: 'Техническая соль «Аралтуз»', spec: 'биг-бэг · без антислёживателя', price: 9500, unit: 'биг-бэг' },
    { id: 'salt_anti', name: 'Техническая соль «Аралтуз»', spec: 'биг-бэг · с антислёживателем', price: 9500, unit: 'биг-бэг' },
  ]},
  { id: 'peskosol', name: 'Пескосоль', href: `${G}peskosol/`, rows: [
    { id: 'ps80', name: 'Пескосоль', spec: 'россыпью · 80/20', price: 2900, unit: 'т' },
    { id: 'ps70', name: 'Пескосоль', spec: 'россыпью · 70/30', price: 3500, unit: 'т' },
    { id: 'ps50', name: 'Пескосоль', spec: 'россыпью · 50/50', price: 4700, unit: 'т' },
  ]},
];
export const catalogSize = catalog.reduce((n, g) => n + g.rows.length, 0);
export const groupMin = (id: string) => Math.min(...catalog.find(g => g.id === id)!.rows.map(r => r.price));
