// Shared data for waste-type pages (template docs/pages/waste-type.md): the ways to remove waste, compared on every
// type page («8 м³ или другое?») and linked in «Другие способы». Prices and sizes come from prices.ts only (D-46).
import { P, S, N, rub, wasteHref, type MiniId } from './prices';

export type WasteWayId = 'gazel' | 'container8' | 'container20' | 'container27' | 'dump';
export type WasteWay = {
  id: WasteWayId;
  name: string;    // row / card title
  size: string;    // volume label
  price: string;   // «от … ₽»
  href?: string;   // own page
  when: string;    // when to choose it, one sentence
  mini: MiniId;    // vehicle mini of the price row (icons.svg)
};

const nb = ' ';
export const wasteWays: WasteWay[] = [
  { id: 'gazel', name: 'Газель', size: `до ${S.gazel}${nb}м³`, price: `от ${rub(P.gazel)} ₽`, href: wasteHref.gazel, mini: 'v-gazel',
    when: 'Мусор в мешках после ремонта квартиры, вынос с этажа, узкий двор. Грузим и увозим за одну поездку.' },
  { id: 'container8', name: `Контейнер ${S.container8}${nb}м³`, size: `${S.container8}${nb}м³`, price: `от ${rub(P.container8)} ₽`, href: wasteHref.container8, mini: 'v-skip8',
    when: 'Ремонт дома или дачи, расчистка сарая: бункер стоит у объекта, вы заполняете его сами.' },
  { id: 'container20', name: `Контейнер ${S.container20}${nb}м³`, size: `${S.container20}${nb}м³`, price: `от ${rub(P.container20)} ₽`, href: wasteHref.container20, mini: 'v-cont20',
    when: `Стройка и демонтаж: больше ${S.container8} м³ мусора или тяжёлый бой бетона и кирпича.` },
  { id: 'container27', name: `Контейнер ${S.container27}${nb}м³`, size: `${S.container27}${nb}м³`, price: `от ${rub(P.container27)} ₽`, href: wasteHref.container27, mini: 'v-cont27',
    when: 'Много лёгкого объёмного мусора: дерево, мебель, расчистка участка.' },
  { id: 'dump', name: 'Самосвал', size: `${S.dump20}–${S.dump30}${nb}м³`, price: `от ${rub(P.dump20)} ₽`, href: wasteHref.dump, mini: 'v-dump20',
    when: 'Большой разовый объём с погрузкой экскаватором: остатки после сноса, бой бетона.' },
];

export const wasteWay = (id: WasteWayId) => wasteWays.find(w => w.id === id)!;

// Drafts shown inside <Gap> marks until the client answers (market norm from the page briefs, [hyp]).
// When the client confirms a number, move it to docs/project/prices.md → prices.ts and delete it here.
// Meeting 2026-12-03: confirmed values below are built from prices.ts (P / N) and shown without a gap mark.
const extraDay = `от ${rub(P.containerExtraDay)} ₽ в сутки`;
// Dump-truck payload, t: draft until the client answers (gap dt-payload); the number feeds the weight table of /vyvoz-musora/boj-betona/.
export const dumpT = { 20: 15, 30: 25 } as const;
export const wasteDrafts = {
  container8: { dims: '≈ 3,4 × 1,9 × 1,4 м', tonnes: `до ${N.container8T} т`, extraDay, days: `${N.containerDays} суток у объекта входят в цену` },
  // Газель: body after the drawing and the van on photo P07; loading / floor / wait = market (brief §3–4).
  gazel: { body: 'фургон-будка', dims: '≈ 3,2 × 2,0 × 1,9 м', tonnes: `до ${N.gazelT} т`, tonnesKg: N.gazelT * 1000, height: 'около 2,9 м', pass: 'есть: ТТК и Садовое кольцо',
    // body, dims, height: market norm shown as fact (user 2026-12-06, batch Q20); pass: all vehicles have one (Q26).
    loading: `от ${rub(P.gazelLoading)} ₽`, floor: `от ${rub(P.floorCarry)} ₽ за этаж`, wait: 'час на погрузку — в цене рейса', // floor, wait confirmed 2026-12-06 (batch Q14, Q21)
    // pay confirmed: all options (client 2026-12-06, answer 1).
    pay: 'до или после вывоза, наличными или переводом — как удобно', photo: 'пришлите фото мусора в мессенджер — назовём цену до выезда',
    partial: 'неполный кузов — цена рейса та же', oblast: 'по области цена та же' },
  // Dump trucks (brief samosvalom.md §4–8, D-163). tonnes20 / tonnes30 / wait = gap drafts (dt-payload, dt-wait) [hyp: client 1.1.1
  // «от 15 т» for a 20 m³ truck; 4-axle norm]; access = typical КамАЗ 65115 / 6520 sizes, not client data; pass confirmed (Q26, 24/7).
  dump: { tonnes20: `≈ ${dumpT[20]} т`, tonnes30: `≈ ${dumpT[30]} т`, wait: 'примерно за 15–30 минут',
    access: 'проезд около 3,5 м, твёрдое покрытие или сухой грунт, без низких проводов', pass: 'есть у всех машин: ТТК и Садовое кольцо' },
  // Hook-lift containers 20 / 27 m³ (brief kontejner-20-27-m3.md §3, §6; gap bigcont-size): same footprint, higher walls.
  // tonnesNum feeds the heavy-waste calc (concrete / brick 1,6–2 т/м³ → how many m³ of rubble fit by weight).
  // Payload confirmed 2026-12-06 (batch Q3) → prices.ts N; dims still a draft (gap bigcont-size).
  container20: { dims: '≈ 6,2 × 2,5 × 1,9 м', tonnes: `до ${N.container20T} т`, tonnesNum: N.container20T, extraDay },
  container27: { dims: '≈ 6,2 × 2,5 × 2,5 м', tonnes: `до ${N.container27T} т`, tonnesNum: N.container27T, extraDay },
  // pass, heavy confirmed 2026-12-06 (client answers 2, 6; heavy = «в любую машину», price of the trip within payload — user).
  bigcont: { site: 'ровная площадка ≈ 15 × 3,5 м, проезд от 3,5 м, без низких проводов и арок', pass: 'работаем ночью, есть пропуска в ТТК и Садовое кольцо',
    heavy: 'по цене рейса, если не тяжелее допустимого веса' },
  // Apartment page (brief iz-kvartiry.md §6, §9). lift, pack, packPrice, clutterPrice confirmed 2026-12-06 (client answers 7, 8, 13);
  // Sorting things with the owner: no answer, declined for now (D-107) — not shown.
  flat: { lift: 'защищаем лифт и пол, убираем за собой', pack: 'соберём россыпь в мешки', packPrice: `от ${rub(P.loaderHour)} ₽ в час за грузчика`,
    clutterPrice: 'по фото и площади квартиры' },
  // Loaders page (brief s-gruzchikami.md §6, §9). crew, hour confirmed 2026-12-06 (client answers 9, 13); dismantle, office, places still drafts.
  loaders: { crew: `бригаду собираем под объём, на большой объект — до ${N.loadersMax} грузчиков и больше`, hour: `от ${rub(P.loaderHour)} ₽ в час за грузчика`,
    dismantle: 'разберём шкафы и кровати своим инструментом', office: 'вечером и в выходные, чтобы не мешать работе',
    places: 'офисы, склады, подвалы, чердаки, гаражи' },
  // Furniture / bulky page (brief krupnogabaritnyj.md §4, §6, §9): small order (market 3 000–6 000 ₽ per sofa), appliances;
  // market norm until the client answers.
  bulky: { item: `от ${rub(P.furniture)} ₽`, dismantlePrice: 'демонтаж мебели — отдельно, по площади',
    office: 'вывозим офисную мебель с демонтажом и утилизацией', dismantle: 'разбираем на месте своим инструментом',
    appliances: 'технику, ванны и пианино вывозим, ванну демонтируем', piano: '4 грузчика, доплата по фото' },
} as const;

// Bulk density of heavy construction waste (бетон, кирпич, бой), т/м³ — market rule, brief §6.6.
export const heavyDensity = [1.6, 2] as const;

// m³ of concrete / brick debris that fit a vehicle by weight (tonnes ÷ 2…1,6 т/м³), rounded down.
export const heavyFit = (tonnes: number) => [Math.floor(tonnes / heavyDensity[1]), Math.floor(tonnes / heavyDensity[0])] as const;

// Typical bag volume: 1 м³ ≈ 15–20 строительных мешков по 50–60 л (D-50 estimate).
export const bagsPerM3 = [15, 20] as const;
// Heavy construction bags (plaster, tile, brick): 30–40 kg each — the vehicle hits its weight limit before its volume.
export const heavyBagKg = [30, 40] as const;

// Client 2026-12-06: the licence covers hazard classes 3 and 4; this group goes under the licence and a contract, price by contract.
// Mercury lamps (class I) are not mentioned: the site lists only what is taken under the licence (user 2026-12-06).
export const licensedWaste = 'Шины, краски, шифер — отходы 3–4 класса, по лицензии и договору, цена по запросу';
export const licenceFact = 'Лицензия на транспортировку и утилизацию отходов';
// Client 2026-12-06 (answer 0): overload «по договорённости, но особо не возим».
export const overloadNote = 'Перегруженный контейнер везём только по договорённости и неохотно: лучше пришлите фото мусора заранее — подберём машину по весу.';

// Trust-strip items of the waste pages (stage 6, D-168): icon from the sprite, bold line, grey line. Each one is a fact the page already states
// (hero facts, price card foot, documents, steps, FAQ); a page lists only the items its own text states (review-lessons «shared-list-overreach»).
export const wasteTrust = {
  s60: { icon: 'clock', b: 'Подача', t: 'за 60 минут' },                   // «День в день, обычно за 60 минут» (FAQ, hero fact)
  tickets: { icon: 'certificate', b: 'Талоны и акты', t: 'полигона' },     // price card foot, documents tile
  contract: { icon: 'receipt', b: 'Договор', t: 'цены с НДС' },            // documents tiles, price rows
  h24: { icon: 'phone', b: 'Заявки', t: 'принимаем круглосуточно' },       // FAQ, steps
};
