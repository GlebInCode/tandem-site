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
// Waste-type page URLs (D-64: separate pages for 20 and 27 m³).
export const wasteHref = { gazel: `${W}gazel/`, container8: `${W}kontejner-8-m3/`, container20: `${W}kontejner-20-m3/`, container27: `${W}kontejner-27-m3/`,
  flat: `${W}iz-kvartiry/`, furniture: `${W}mebel/`, loaders: `${W}s-gruzchikami/` } as const; // flat D-67, furniture D-69 (was /krupnogabaritnyj/), loaders D-68
const container8Href = wasteHref.container8;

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
  { name: `Контейнер ${S.container20}\u00a0м³`, price: r(P.container20), href: wasteHref.container20, draw: 'container-20' },
  { name: `Контейнер ${S.container27}\u00a0м³`, price: r(P.container27), href: wasteHref.container27, draw: 'container-27' },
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

// Full catalog (prices.md → «Full materials catalog»). Row = one price-list position (ID); the fraction or kind is the row label,
// colour / group / quarry / note are tags (designer review 2026-12-02). Sections group the page price list.
// price null = not known yet (client gap `soil-prices`): the price list shows «по запросу».
export type CatRow = { id: string; frac?: string; kind?: string; color?: string; grade?: string; origin?: string; note?: string; price: number | null; unit?: 'биг-бэг' };
export type CatGroup = { id: string; section: 'shcheben' | 'mixes' | 'soil' | 'winter'; name: string; item: string; href: string; col1: 'Фракция' | 'Вид'; use: string; rows: CatRow[] };
export const catalog: CatGroup[] = [
  { id: 'shchebenGranite', section: 'shcheben', name: 'Щебень гранитный', item: 'Щебень гранитный', href: `${G}shcheben/granitnyj/`, col1: 'Фракция', use: 'Самый прочный: бетон, фундаменты, дороги', rows: [
    { id: 'gr4_8', frac: '4–8 мм', price: 3050 },
    { id: 'gr5_10p', frac: '5–10 мм', color: 'розовый', price: 3050 },
    { id: 'gr5_10g', frac: '5–10 мм', color: 'серый', price: 3050 },
    { id: 'gr5_20_3', frac: '5–20 мм', grade: 'III', price: 3350 },
    { id: 'gr5_20_2', frac: '5–20 мм', color: 'розовый / серый', grade: 'II', price: 3350 },
    { id: 'gr8_11', frac: '8–11 мм', price: 3550 },
    { id: 'gr8_16', frac: '8–16 мм', grade: 'I', price: 3550 },
    { id: 'gr10_20', frac: '10–20 мм', grade: 'I', price: 3500 },
    { id: 'gr11_16', frac: '11–16 мм', price: 3550 },
    { id: 'gr16_31', frac: '16–22, 22–31 мм', price: 3350 },
    { id: 'gr20_40t', frac: '20–40 мм', origin: 'Таммисуо', price: 2900 },
    { id: 'gr20_40p', frac: '20–40 мм', color: 'розовый', price: 2900 },
    { id: 'gr20_40g', frac: '20–40 мм', color: 'серый', price: 2900 },
    { id: 'gr25_60', frac: '25–60 мм', price: 2900 },
    { id: 'gr40_70', frac: '40–70 мм', price: 2900 },
  ]},
  { id: 'shchebenGravel', section: 'shcheben', name: 'Щебень гравийный', item: 'Щебень гравийный', href: `${G}shcheben/gravijnyj/`, col1: 'Фракция', use: 'Дешевле гранитного: бетон, подсыпка, дренаж', rows: [
    { id: 'gv5_20', frac: '5–20 мм', price: 2600 },
    { id: 'gv20_40', frac: '20–40 мм', price: 2700 },
    { id: 'gv40_70', frac: '40–70 мм', price: 2700 },
  ]},
  { id: 'shchebenLimestone', section: 'shcheben', name: 'Щебень известняковый', item: 'Щебень известняковый', href: `${G}shcheben/izvestnyakovyj/`, col1: 'Фракция', use: 'Самый недорогой, напрямую с карьера: отсыпка дорог и площадок', rows: [
    { id: 'lm5_20', frac: '5–20 мм', price: 1900 },
    { id: 'lm20_40', frac: '20–40 мм', price: 2100 },
    { id: 'lm40_70', frac: '40–70 мм', price: 2050 },
  ]},
  { id: 'otsev', section: 'mixes', name: 'Отсев', item: 'Отсев', href: `${G}otsev/`, col1: 'Вид', use: 'Для дорожек и укладки плитки', rows: [
    { id: 'ots_gray', kind: 'гранитный', color: 'серый', note: '0–5 мм', price: 2650 },
    { id: 'ots_pink', kind: 'гранитный', color: 'розовый', note: '0–5 мм', price: 2550 },
    { id: 'ots_gravel', kind: 'гравийный', price: 1250 },
  ]},
  { id: 'pesok', section: 'mixes', name: 'Песок', item: 'Песок', href: `${G}pesok/`, col1: 'Вид', use: 'Для засыпки, бетона и раствора', rows: [
    { id: 'snd_washed', kind: 'мытый', price: 1100 },
    { id: 'snd_washed_fine', kind: 'мытый', note: 'мелкий', price: 1150 },
    { id: 'snd_quarry', kind: 'карьерный', price: 600 },
  ]},
  { id: 'pgs', section: 'mixes', name: 'ПГС', item: 'ПГС', href: `${G}pgs/`, col1: 'Вид', use: 'Песчано-гравийная смесь для засыпки и подсыпки', rows: [
    { id: 'pgs30', kind: 'обычная', note: '30%', price: 1450 },
    { id: 'pgs50', kind: 'обогащённая', note: '50%', price: 1850 },
  ]},
  { id: 'shchps', section: 'mixes', name: 'ЩПС', item: 'ЩПС', href: `${G}shchps/`, col1: 'Вид', use: 'Щебёночно-песчаная смесь для основания дорог и площадок', rows: [
    { id: 'sps_gv45', kind: 'на гравии', note: 'С4, С5', price: 1900 },
    { id: 'sps_gv6', kind: 'на гравии', note: 'С6', price: 1900 },
    { id: 'sps_lm', kind: 'на известняке', note: 'С4, С5, С7', price: 1900 },
    { id: 'sps_gr', kind: 'на граните', price: 2750 },
  ]},
  { id: 'asfalt', section: 'mixes', name: 'Асфальтная крошка', item: 'Асфальтная крошка', href: `${G}asfaltnaya-kroshka/`, col1: 'Вид', use: 'Для подсыпки дорог, площадок и парковок', rows: [
    { id: 'asph', kind: 'асфальтная крошка', price: 1650 },
  ]},
  // Soils: added on the client's request 2026-12-02 (D-60); not in the 2026-11-01 price list, prices unknown.
  { id: 'chernozem', section: 'soil', name: 'Чернозём', item: 'Чернозём', href: `${G}chernozem/`, col1: 'Вид', use: 'Для огорода, клумб, сада и газона', rows: [
    { id: 'chern', kind: 'чернозём', price: null },
  ]},
  { id: 'grunt', section: 'soil', name: 'Грунт', item: 'Грунт', href: `${G}plodorodnyj-grunt/`, col1: 'Вид', use: 'Плодородный — для сада и газона, простой — чтобы поднять участок', rows: [
    { id: 'soil_fert', kind: 'плодородный', price: null },
    { id: 'soil_lawn', kind: 'газонный', price: null },
    { id: 'soil_fill', kind: 'для подсыпки участка', price: null },
  ]},
  { id: 'sol', section: 'winter', name: 'Техническая соль', item: 'Техническая соль', href: `${G}tehnicheskaya-sol/`, col1: 'Вид', use: 'Против гололёда, в биг-бэгах', rows: [
    { id: 'salt_plain', kind: '«Аралтуз»', note: 'без антислёживателя', price: 9500, unit: 'биг-бэг' },
    { id: 'salt_anti', kind: '«Аралтуз»', note: 'с антислёживателем', price: 9500, unit: 'биг-бэг' },
  ]},
  { id: 'peskosol', section: 'winter', name: 'Пескосоль', item: 'Пескосоль', href: `${G}peskosol/`, col1: 'Вид', use: 'Посыпка дорог и площадок зимой, россыпью', rows: [
    { id: 'ps80', kind: '80/20', note: 'россыпью', price: 2900 },
    { id: 'ps70', kind: '70/30', note: 'россыпью', price: 3500 },
    { id: 'ps50', kind: '50/50', note: 'россыпью', price: 4700 },
  ]},
];
export const sections = [
  { id: 'shcheben', name: 'Щебень' }, { id: 'mixes', name: 'Песок, отсев и смеси' }, { id: 'soil', name: 'Чернозём и грунт' }, { id: 'winter', name: 'Зимние материалы' },
] as const;
// Positions with a known price (the client price list); soils without prices are not counted.
export const catalogSize = catalog.reduce((n, g) => n + g.rows.filter(r => r.price !== null).length, 0);
export const groupMin = (id: string) => Math.min(...catalog.find(g => g.id === id)!.rows.flatMap(r => r.price === null ? [] : [r.price]));

// Rows for the price list: label + tags; positions with the same label, group (grade), price and unit are merged into one row.
export type PriceLine = { ids: string[]; label: string; tags: string[]; price: number | null; unit: 'т' | 'биг-бэг'; title: string };
export function priceLines(g: CatGroup): PriceLine[] {
  const out: PriceLine[] = [];
  for (const r of g.rows) {
    const label = r.frac ?? r.kind ?? '';
    const tags = [r.color, r.grade && `${r.grade} группа`, r.origin, r.note].filter(Boolean) as string[];
    const unit = r.unit ?? 'т';
    const same = out.find(l => l.label === label && l.price === r.price && l.unit === unit && !r.grade && !l.tags.some(t => t.endsWith('группа')));
    if (same) { same.ids.push(r.id); same.tags.push(...tags.filter(t => !same.tags.includes(t))); continue; }
    out.push({ ids: [r.id], label, tags, price: r.price, unit, title: '' });
  }
  for (const l of out) l.title = [l.label.toLowerCase() === g.item.toLowerCase() ? g.item : `${g.item} ${l.label}`, ...l.tags].join(', ');
  return out;
}
