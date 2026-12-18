// The one navigation data file (D-168, stage 2): feeds the mega panels, the phone accordion and the footer sitemap.
// hrefs are plain site paths, rendered through link(); an item whose page is not built is dropped (live(), D-109).
// Prices: the same «от» price the hub / category card of that page shows, built from prices.ts only (no number typed here).
// Pages not listed on purpose: fraction pages (shcheben/*/5-20, 20-40) and sand subpages (pesok/karernyj, mytyj) are reached from their parent pages.
import { P, N, S, rub, groupMin, groupFrom, pricesDate } from './prices';
import { live } from './site';

export type NavItem = {
  name: string;
  href: string;
  price?: string;                       // «от 2 850 ₽», rendered by priceHtml
  ask?: 'по запросу' | 'по заявке';     // grey text instead of a price, as the target page says
  tag?: 'сезон';
  short?: string;                       // name on phones
  foot?: string | false;                // name in the footer; false = left out (the page is reached from a merged label)
};
export type NavGroup = { head?: string; items: NavItem[]; panelOnly?: boolean; unit?: string }; // unit: the column head says «за тонну»; cross-sell cards (data/crosssell.ts) need it spelled out
export type NavJob = {
  id: 'materialy' | 'vyvoz' | 'raboty' | 'util';
  label: string;
  sub: string;                          // grey line under the title in the phone menu
  cols: NavGroup[][];                   // columns of the panel; every column holds one or two groups (head + rows)
  feat: { img: string; alt: string; title: string; text: string; more: string; href: string; order?: string };
  all: { text: string; more: string; href: string };
};

const from = (n: number, unit = '') => `от ${rub(n)} ₽${unit}`;
// Lowest price of a catalog group, or «по запросу» while the whole group is without a price (recycled stone, D-160).
const group = (id: string, unit = ''): Pick<NavItem, 'price' | 'ask'> => {
  const n = groupFrom(id);
  return n === null ? { ask: 'по запросу' } : { price: from(n, unit) };
};
const M = '/nerudnye-materialy/', W = '/vyvoz-musora/', A = '/asfaltirovanie/';

const jobsAll: NavJob[] = [
  { id: 'materialy', label: 'Материалы', sub: 'щебень, песок, смеси, грунт',
    cols: [
      [{ head: 'Щебень, за тонну', unit: '/т', items: [
        { name: 'Гранитный', href: `${M}shcheben/granitnyj/`, ...group('shchebenGranite'), foot: false },
        { name: 'Гравийный', href: `${M}shcheben/gravijnyj/`, ...group('shchebenGravel'), foot: false },
        { name: 'Известняковый', href: `${M}shcheben/izvestnyakovyj/`, ...group('shchebenLimestone'), foot: false },
        { name: 'Вторичный', href: `${M}shcheben/vtorichnyj/`, ...group('shchebenRecycled'), foot: false },
        { name: 'Весь щебень', href: `${M}shcheben/`, foot: 'Щебень' },
      ] }],
      [{ head: 'Песок и смеси, за тонну', unit: '/т', items: [
        { name: 'Песок', href: `${M}pesok/`, ...group('pesok') },
        { name: 'Отсев', href: `${M}otsev/`, ...group('otsev') },
        { name: 'ПГС', href: `${M}pgs/`, ...group('pgs') },
        { name: 'ЩПС', href: `${M}shchps/`, ...group('shchps') },
        { name: 'Асфальтная крошка', href: `${M}asfaltnaya-kroshka/`, ...group('asfalt') },
      ] }],
      [{ head: 'Грунт для участка, за м³', unit: '/м³', items: [
        { name: 'Чернозём', href: `${M}chernozem/`, ...group('chernozem') },
        { name: 'Плодородный грунт', href: `${M}plodorodnyj-grunt/`, ...group('grunt') },
      ] }, { head: 'Доставка', panelOnly: true, items: [
        { name: 'Машины, тонар, города', href: '/dostavka/', foot: false },
      ] }],
    ],
    feat: { img: '/img/work-limestone-tonar.jpg', alt: 'Тонар с известняковым щебнем разгружается на площадке', href: '/dostavka/',
      title: 'Привозим своими машинами', text: `Самосвал ${S.matTruckM3}\u00a0м³, тонар от ${N.tonarMinT}\u00a0т. Подберём машину под подъезд и пропуск.`, more: 'Как работает доставка' },
    all: { text: `С НДС, без доставки · прайс от ${pricesDate}`, more: 'Все материалы и прайс', href: M } },

  { id: 'vyvoz', label: 'Вывоз', sub: 'мусор, грунт, снег',
    cols: [
      [{ head: 'Строительный мусор, за рейс', unit: ' за рейс', items: [
        { name: `Контейнер ${S.container8}\u00a0м³`, href: `${W}kontejner-8-m3/`, price: from(P.container8) },
        { name: `Контейнер ${S.container20}\u00a0м³`, href: `${W}kontejner-20-m3/`, price: from(P.container20) },
        { name: `Контейнер ${S.container27}\u00a0м³`, href: `${W}kontejner-27-m3/`, price: from(P.container27) },
        { name: 'Газель', href: `${W}gazel/`, price: from(P.gazel) },
        { name: `Самосвал ${S.dump20} и ${S.dump30}\u00a0м³`, href: `${W}samosvalom/`, price: from(P.dump20) },
      ] }],
      [{ head: 'По ситуации', unit: ' за рейс', items: [
        { name: 'Из квартиры', href: `${W}iz-kvartiry/`, price: from(P.gazel) },
        { name: 'С грузчиками', href: `${W}s-gruzchikami/`, price: `от ${rub(P.loaderHour)} ₽ в час` },
        { name: 'Мебель, КГМ', href: `${W}mebel/`, price: from(P.furniture) },
        { name: 'Бой бетона и кирпича', href: `${W}boj-betona/`, price: from(P.dump20), short: 'Бой бетона', foot: 'Бой бетона' },
      ] }],
      [{ head: 'Грунт и снег, за м³', unit: '/м³', items: [
        { name: 'Вывоз грунта', href: '/vyvoz-grunta/', price: from(P.soil) },
        { name: 'Загрязнённый грунт', href: '/vyvoz-grunta/zagryaznennyj/', ask: 'по заявке' },
        { name: 'Вывоз снега', href: '/vyvoz-snega/', price: from(P.snow), tag: 'сезон' },
      ] }],
    ],
    feat: { img: '/img/snow-loading.jpg', alt: 'Погрузка снега в самосвал', href: '/vyvoz-snega/',
      title: 'Вывоз снега — сезон', text: 'Самосвалы с погрузкой, ночью и в выходные. Талон пункта на каждый рейс.', more: 'Цены на вывоз снега' },
    all: { text: 'Вывоз и утилизация на полигоне включены в цену рейса', more: 'Все способы вывоза', href: W } },

  { id: 'raboty', label: 'Работы', sub: 'котлован, траншеи, асфальт',
    cols: [
      [{ head: 'Земляные работы', items: [
        { name: 'Разработка котлована', href: '/razrabotka-kotlovana/', price: from(P.pitDig, '/м³') },
        { name: 'Копка траншей', href: '/razrabotka-kotlovana/#transhei' },
        { name: 'Вывоз грунта после копки', href: '/vyvoz-grunta/', price: from(P.soil, '/м³'), short: 'Грунт после копки', foot: false },
      ] }],
      [{ head: 'Асфальтирование', items: [
        { name: 'Асфальтирование', href: A },
        { name: 'Укладка асфальтной крошки', href: `${A}kroshkoj/`, price: from(P.crumbLaying, '/м²'), short: 'Укладка крошки', foot: 'Укладка крошки' },
        { name: 'Дороги в СНТ', href: `${A}snt/` },
        { name: 'Участок, двор, дача', href: `${A}uchastok/` },
        { name: 'Территории и парковки', href: `${A}territorii/`, short: 'Территории, парковки' },
      ] }],
    ],
    feat: { img: '/img/work-asphalt-paving.jpg', alt: 'Укладка асфальта на участке', href: '/razrabotka-kotlovana/', order: 'Котлован, вывоз грунта, щебень и песок, асфальт — посчитать вместе',
      title: 'Строите дом?', text: 'Котлован, вывоз грунта, щебень и песок, асфальт у дома — одной компанией.', more: 'Посчитать всё вместе' },
    all: { text: 'Своя техника: экскаваторы и самосвалы', more: 'Асфальтирование', href: A } },

  { id: 'util', label: 'Утилизация', sub: 'отходы 3–5 класса',
    cols: [
      [{ head: 'Отходы 3–5 класса', items: [
        { name: 'Опасные отходы', href: '/utilizaciya-opasnyh-othodov/' },
        { name: 'Промышленные отходы', href: '/utilizaciya-opasnyh-othodov/promyshlennye-othody/', ask: 'по заявке' },
        { name: 'Загрязнённый грунт', href: '/vyvoz-grunta/zagryaznennyj/', ask: 'по заявке' },
      ] }],
    ],
    feat: { img: '/img/work-drums-workshop.jpg', alt: 'Бочки с отходами в цехе', href: '/utilizaciya-opasnyh-othodov/',
      title: 'Работаем по лицензии', text: 'Вывоз, обезвреживание и утилизация отходов 3 и 4 класса по лицензии. Договор и акты для отчётности.', more: 'Как мы работаем' },
    all: { text: 'Вывоз, обезвреживание и утилизация по договору, с актами', more: 'Об утилизации', href: '/utilizaciya-opasnyh-othodov/' } },
];

// The price a cross-sell card shows for a page (data/crosssell.ts): the same «от» price as the menu, with the unit of the column head spelled out.
const tail = /₽(\S|\s(в|за)\s)/;
const menuPrice = new Map<string, Pick<NavItem, 'price' | 'ask'>>();
for (const j of jobsAll) for (const c of j.cols) for (const g of c) for (const i of g.items) {
  if (menuPrice.has(i.href) || !(i.price || i.ask)) continue;
  menuPrice.set(i.href, i.ask ? { ask: i.ask } : { price: tail.test(i.price!) ? i.price : i.price + (g.unit ?? '') });
}
export const menuPriceOf = (href: string) => menuPrice.get(href);

// Only built pages stay (D-109); a group or column that lost every item goes too.
const liveItems = (items: NavItem[]) => items.filter(i => live(i.href));
export const navJobs: NavJob[] = jobsAll.map(j => ({
  ...j,
  cols: j.cols.map(c => c.map(g => ({ ...g, items: liveItems(g.items) })).filter(g => g.items.length)).filter(c => c.length),
}));

// Footer columns: the same items, short names, a href once per column.
export const footerJobs = navJobs.map(j => {
  const seen = new Set<string>();
  const items = j.cols.flat().filter(g => !g.panelOnly).flatMap(g => g.items).flatMap(i => {
    if (i.foot === false || seen.has(i.href)) return [];
    seen.add(i.href);
    return [{ name: i.foot || i.name, href: i.href }];
  });
  return { label: j.label, items };
});

// Links under the jobs (utility row, phone menu) and the footer column «Компания». Contacts = the footer anchor on every page (no contacts page built, D-109).
export const quickLinks: { name: string; href: string }[] = [
  { name: 'Доставка', href: '/dostavka/' },
  { name: 'Контакты', href: '#kontakty' },
].filter(c => c.href.startsWith('#') || live(c.href));
export const companyLinks = [...quickLinks, ...[{ name: 'Политика конфиденциальности', href: '/privacy/' }].filter(c => live(c.href))];
