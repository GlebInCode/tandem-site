// Data for the asphalt section /asfaltirovanie/ (hub, /kroshkoj/, СНТ, участок, территории): brief docs/pages/briefs/asfaltirovanie.md, D-167.
// TANDEM lays hot asphalt and crumb; the hot mix is brought by the asphalt plant straight into the paver (TANDEM neither sells nor delivers it).
// Numbers come from prices.ts (crumbLaying, crumbLayingMinM2, pitDig, soil) and kroshka.ts (asph via crumbPrice, crumbK, crumbDensity, crumbLayers):
// nothing is typed here; there is no hot-asphalt price until gap asf-hot-price is answered.
// Facts only the client can give are gaps asf-* (data/gaps.ts); page text keeps them inside <Gap>, FAQ items with a gap stay out of FAQPage JSON-LD.
import { P, N, rub, deliveryNote } from './prices';
import { crumbPrice, crumbDensity, crumbDRange, crumbK, crumbLayers, KR } from './kroshka';
import type { FaqItem } from '../components/Faq.astro';
import type { InfoTile } from '../components/waste/InfoTiles.astro';
import type { GapId } from './gaps';

export const AS = '/asfaltirovanie/';
export const KRH = `${AS}kroshkoj/`;
export type AsId = 'hub' | 'kroshkoj' | 'snt' | 'uchastok' | 'territorii';
export type ObjId = Exclude<AsId, 'hub' | 'kroshkoj'>;

// Data flag: gap asf-price-incl may answer that the crumb is already inside the laying price → the crumb line leaves the examples.
export const crumbInPrice = false;

const dec = (n: number) => String(n).replace('.', ',');
const nb = ' ';
const min = N.crumbLayingMinM2;

// Worked example from price IDs: laying = m² × crumbLaying; crumb = tonnes × asph, tonnes = m² × layer × crumbK × crumbDensity (rounded).
export type Example = { id: ObjId; t: string; l: number; w: number; cm: number };
export const exampleDefs: Example[] = [
  { id: 'snt', t: 'Дорога в СНТ', l: 3.5, w: 200, cm: 10 },
  { id: 'uchastok', t: 'Двор частного дома', l: 10, w: 20, cm: 10 },
  { id: 'territorii', t: 'Площадка у склада', l: 20, w: 30, cm: 15 },
];
export function worked(e: Example) {
  const m2 = e.l * e.w;
  const tonnes = Math.round(m2 * e.cm / 100 * crumbK * crumbDensity);
  const laying = m2 * P.crumbLaying;
  const crumb = tonnes * crumbPrice();
  const total = laying + (crumbInPrice ? 0 : crumb);
  return { ...e, m2, tonnes, laying, crumb, total, title: `${e.t} ${dec(e.l)} × ${dec(e.w)} м, слой ${e.cm} см` };
}
export const examples = exampleDefs.map(worked);
export const exampleRows = (x: ReturnType<typeof worked>): [string, string][] => [
  ['Площадь', `${dec(x.m2)}${nb}м²`],
  [`Укладка ${dec(x.m2)}${nb}м² × ${rub(P.crumbLaying)}${nb}₽`, `от ${rub(x.laying)}${nb}₽`],
  ...(crumbInPrice ? [] : [[`Крошка ≈ ${x.tonnes}${nb}т × ${rub(crumbPrice())}${nb}₽`, `от ${rub(x.crumb)}${nb}₽`] as [string, string]]),
];
export const exampleNote = `Крошку считаем по слою после укатки: площадь × слой × ${dec(crumbK)} (осадка при укатке) × ${crumbDRange}${nb}т/м³. Укладка — от ${rub(P.crumbLaying)}${nb}₽/м², точную сумму назовём после замера. Доставка крошки и основание считаются отдельно. ${deliveryNote}.`;

// Layer rows of the crumb page (kroshka.ts): [object, layer, base].
const [pathRow, driveRow, truckRow] = crumbLayers;
// plain spaces here: the FAQ answers (and their FAQPage JSON-LD) keep their text; the table cells carry the no-break spaces
const plain = (t: string) => t.replace(/\u00a0/g, ' ').replace(/\u2060/g, '');
export const layers = { path: plain(pathRow[1]), drive: plain(driveRow[1]), truck: plain(truckRow[1]), truckBase: plain(truckRow[2]) };

export type Block = { id: string; title: string; sub?: string; cols: number; items: InfoTile[] };
// «Асфальт или крошка для …» tile: price = which price line it ends with (hot → gap asf-hot-price, crumb → crumbLaying); gap = extra client claim.
export type Choice = { k: string; t: string; p: string; price: 'hot' | 'crumb'; gap?: GapId; draft?: string };
export type Page = {
  href: string; name: string; title: string; description: string; h1: string; lead: string;
  photo: [file: string, alt: string]; works: [string, string][];
  choice: { title: string; sub: string; items: [Choice, Choice] };
  blocks: Block[]; faq: FaqItem[]; service: string;
};

const crumbFrom = `крошка от ${rub(P.crumbLaying)}${nb}₽/м²`;

// Crumb page (/kroshkoj/): price and minimum area of the crumb only.
export const faqCrumbShared: FaqItem[] = [
  { q: 'Сколько стоит асфальтирование крошкой за м²?', a: `Укладка — от ${rub(P.crumbLaying)} ₽/м². Точную сумму назовём после замера.`, gap: 'asf-price-incl', draft: `Крошка — от ${rub(crumbPrice())} ₽/т, считаем отдельно.` },
  { q: 'Какая минимальная площадь?', a: `От ${min} м². Меньше — можно купить крошку от ${N.matMinT} т и уложить самому: цена и калькулятор на странице про крошку.`, more: ['Асфальтная крошка', KR] },
];

// Hub and object pages: price and minimum area for both coverings (brief §8). Hot asphalt has no price until asf-hot-price is answered.
const faqPrice: FaqItem = { q: 'Сколько стоит асфальтирование за м²?', a: `Укладка крошки — от ${rub(P.crumbLaying)} ₽/м². Горячий асфальт —`, gap: 'asf-hot-price', draft: 'по смете после замера: цена зависит от слоя, смеси и основания.' };
const faqMin: FaqItem = { q: 'Какая минимальная площадь?', a: `Крошку кладём от ${min} м². Меньше — можно купить крошку от ${N.matMinT} т и уложить самому: цена и калькулятор на странице про крошку.`, more: ['Асфальтная крошка', KR], gap: 'asf-hot-plant', draft: 'Минимальную площадь под горячий асфальт уточняем.' };
export const faqShared: FaqItem[] = [faqPrice, faqMin];

const ans = {
  winter: 'Крошку привезём круглый год, укладывают её при плюсовой температуре в сухую погоду.',
  winterHot: 'Горячий асфальт кладём при воздухе не ниже +5 °C, осенью не ниже +10 °C.',
  dust: 'После укатки пыли почти нет. В жару первые недели может пахнуть битумом.',
};

export const faqCrumb: FaqItem[] = [
  ...faqCrumbShared,
  { q: 'Чем крошка отличается от асфальта?', a: 'Крошка — это старый асфальт после фрезы. После укатки битум склеивает слой. Она дешевле горячего асфальта, но под постоянные грузовики нужен именно он. Асфальт мы тоже кладём — смесь привозит завод.', more: ['Асфальтирование', AS] },
  { q: 'Сколько прослужит дорога из крошки?', a: 'При хорошем основании несколько сезонов, а ямы подсыпаются той же крошкой.', gap: 'asf-guarantee', draft: 'Срок гарантии уточняем.' },
  { q: 'Какой нужен слой?', a: `Дорожка — ${layers.path}, подъезд и парковка — ${layers.drive}, дорога для грузовиков — ${layers.truck}. Слой считаем после укатки.` },
  { q: 'Нужно ли основание?', a: 'Да, под крошку кладут щебень 20-40 слоем 15–20 см. На старой грунтовке иногда хватает подсыпки — скажем на замере.', gap: 'asf-base', draft: 'Основание делаем по расчёту.' },
  { q: 'Можно ли укладывать зимой?', a: ans.winter, gap: 'asf-season', draft: 'Сроки работ уточняем.' },
  { q: 'Будет ли пылить?', a: ans.dust, gap: 'asf-tech', draft: 'На дорогах и стоянках проливаем эмульсией.' },
  { q: 'Работаете с юрлицами и СНТ?', a: 'Да, все цены — с НДС.', gap: 'asf-docs', draft: 'Работаем по договору, даём смету и акт.' },
];


// Hub FAQ = brief §8 table: nine questions, answers that rest on a client fact carry a gap and stay out of FAQPage JSON-LD.
export const faqHub: FaqItem[] = [
  faqPrice,
  { q: 'Вы продаёте и привозите асфальт?', a: 'Нет. Горячую смесь привозит только асфальтовый завод — в своих машинах, горячей, прямо к укладчику. Мы её не продаём и не возим, мы укладываем. Крошку привезём и без укладки.', more: ['Асфальтная крошка', KR], gap: 'asf-hot-plant', draft: 'Заказ смеси на заводе берём на себя.' },
  faqMin,
  { q: 'Асфальт или крошка — что выбрать?', a: 'Асфальт ровнее и прочнее, держит грузовики. Крошка дешевле, подходит для легковых машин и сезонной техники, а яму в ней чинят подсыпкой.', more: ['Укладка крошки', KRH] },
  { q: 'Какой слой асфальта нужен?', a: 'Слой зависит от нагрузки:', gap: 'asf-tech', draft: 'двор и дорожки — 4–5 см, проезды и парковки — 5–6 см, под грузовики — два слоя.' },
  { q: 'Нужно ли основание?', a: 'Да: корыто и щебень или ЩПС слоем 15–20 см с укаткой. На старом асфальте иногда кладут поверх — скажем на замере.', gap: 'asf-base', draft: 'Основание делаем по расчёту.' },
  { q: 'В какую погоду кладёте асфальт?', a: 'В сухую. Крошку привезём круглый год, а укладываем её при плюсовой температуре.', gap: 'asf-season', draft: ans.winterHot },
  { q: 'Сколько прослужит покрытие?', a: 'Срок зависит от основания и нагрузки.', gap: 'asf-guarantee', draft: 'Срок гарантии уточняем.' },
  { q: 'Работаете с юрлицами и СНТ?', a: 'Да, все цены — с НДС.', gap: 'asf-docs', draft: 'Работаем по договору, даём смету и акт.' },
];

// Object cards (hub and crumb page): photo, alt, heading, line.
export const objectCards: { id: ObjId; photo: string; alt: string; h: string; t: string }[] = [
  { id: 'snt', photo: 'work-asphalt-road.jpg', alt: 'Дорога: новое покрытие рядом с основанием', h: 'Дороги в СНТ', t: 'Дорога, разъезды, расчёт на один участок.' },
  { id: 'uchastok', photo: 'work-asphalt-plot-base.jpg', alt: 'Основание частного участка под укладку', h: 'Участок, двор, дача', t: 'Въезд, площадка под машину, дорога на даче.' },
  { id: 'territorii', photo: 'work-asphalt-finished.jpg', alt: 'Готовая дорога на территории предприятия', h: 'Территории и парковки', t: 'Подъезд к складу, стоянка, площадка предприятия.' },
];

const sntPer = (n: number) => rub(Math.round(examples.find(e => e.id === 'snt')!.total / n / 1000) * 1000);

export const pages: Record<ObjId, Page> = {
  snt: {
    href: `${AS}snt/`, name: 'СНТ', service: 'Асфальтирование дорог в СНТ',
    title: `Асфальтирование дорог в СНТ — асфальт и ${crumbFrom} | ТАНДЕМ`,
    description: `Асфальтируем дороги в СНТ: горячий асфальт и крошка. Основание из своего щебня, укатка катками, крошка от ${min}${nb}м². Цены с НДС.`,
    h1: 'Асфальтирование дорог в СНТ',
    lead: 'Кладём на дорогах СНТ асфальт и асфальтовую крошку. Крошка — привычное покрытие для СНТ: дешевле асфальта, после укатки почти не пылит, а ямы засыпают той же крошкой. Для главной дороги можно взять асфальт.',
    choice: {
      title: 'Асфальт или крошка для дороги в СНТ', sub: 'Выбор зависит от бюджета и от того, какая техника ездит по дороге.',
      items: [
        { k: 'Горячий асфальт', t: 'Для главной дороги', p: 'Ровнее и прочнее, держит и грузовики со стройматериалами. Смета больше, поэтому решает правление.', price: 'hot' },
        { k: 'Крошка', t: 'Привычное покрытие для СНТ', p: 'Дешевле, после укатки почти не пылит, ямы засыпают той же крошкой. Для дорог между участками её хватает.', price: 'crumb' },
      ],
    },
    photo: ['work-asphalt-road.jpg', 'Новое покрытие рядом с подготовленным основанием дороги'],
    works: [
      ['work-asphalt-layer.jpg', 'Проверяем толщину слоя'],
      ['work-asphalt-roller-base.jpg', 'Каток укатывает щебёночное основание'],
      ['work-asphalt-crumb-truck.jpg', 'Асфальтная крошка в нашем самосвале'],
    ],
    blocks: [{
      id: 'pravlenie', title: 'Для правления СНТ', cols: 4,
      sub: 'Правлению нужна понятная сумма на дорогу и на одного собственника. Считаем так: дорогу делим на участки, цену — на число участков.',
      items: [
        { k: 'Размеры', t: 'Ширина 3–4,5 м, с разъездами', p: 'На длинной дороге нужны разъезды, чтобы встречные машины могли разъехаться.' },
        { k: 'Минимум', t: `От ${min}${nb}м²`, p: `Это около ${Math.round(min / 3.5 / 10) * 10} м дороги шириной 3,5 м. Меньше — привезём крошку, уложите сами.` },
        { k: 'Грунтовка', t: 'Ямы засыплем крошкой', p: 'Если дорога грунтовая, ямы и колеи можно засыпать крошкой и укатать.' },
        { k: 'Оплата', t: 'Договор с СНТ', p: 'Оплата по договору с правлением —', gap: 'asf-docs', draft: 'безнал, НДС, смета и акт.' },
      ],
    }],
    faq: [
      ...faqShared,
      { q: 'Как правлению получить смету?', a: 'Пришлите длину и ширину дороги и адрес — посчитаем укладку и крошку по слою.', gap: 'asf-docs', draft: 'Смету для правления составим после замера.' },
      { q: 'Сколько приходится на один участок?', a: `Общую сумму делим на число участков. Например, дорога из примера выше при 20 участках — около ${sntPer(20)}${nb}₽ на участок без доставки и основания.` },
      { q: 'Можно ли делать дорогу частями?', a: `Можно разбить дорогу на участки по годам, площадь одного заказа — от ${min} м².`, gap: 'asf-docs', draft: 'Порядок оплаты частями уточняем.' },
      { q: 'Какой ширины делать дорогу в СНТ?', a: 'Для одной полосы хватает 3–3,5 м, для двух встречных машин нужно 5,5–6 м. В СНТ чаще делают 3,5–4,5 м с разъездами, ширину выбирает правление.' },
      { q: 'Что делать с ямами на грунтовой дороге?', a: 'Засыплем ямы крошкой и укатаем. Если дорога сильно разбита, лучше уложить слой крошки по всей ширине.' },
      { q: 'Можно ли укладывать зимой?', a: ans.winter, gap: 'asf-season', draft: ans.winterHot },
    ],
  },
  uchastok: {
    href: `${AS}uchastok/`, name: 'Участок', service: 'Асфальтирование участка и двора',
    title: 'Асфальтирование участка и двора — асфальт и крошка | ТАНДЕМ',
    description: `Асфальтируем двор, въезд и дорогу на участке: горячий асфальт и крошка. Основание из своего щебня, укатка катками, крошка от ${min}${nb}м². Цены с НДС.`,
    h1: 'Асфальтирование участка, двора и дачи',
    lead: 'Кладём асфальт и асфальтовую крошку во дворе, на въезде и на дорожках к дому. Крошку и щебень для основания привозим сами.',
    choice: {
      title: 'Асфальт или крошка для участка и двора', sub: 'Во дворе выбирают между ровным покрытием и ценой.',
      items: [
        { k: 'Горячий асфальт', t: 'Ровный двор и дорожки', p: 'Ровнее и прочнее: двор, дорожки и площадка выглядят как городские. Укладчику нужен заезд на участок.', price: 'hot', gap: 'asf-hot-plant', draft: 'Минимальную площадь уточняем.' },
        { k: 'Крошка', t: 'Въезд и площадка дешевле', p: 'Держит легковую машину и не расползается под колёсами. Дешевле асфальта и подходит, когда нужен простой въезд или площадка.', price: 'crumb' },
      ],
    },
    photo: ['work-asphalt-plot-base.jpg', 'Основание на частном участке под укладку, каток уже прошёл'],
    works: [
      ['work-asphalt-roller-base.jpg', 'Каток укатывает щебёночное основание'],
      ['work-asphalt-layer.jpg', 'Проверяем толщину слоя'],
      ['work-asphalt-crumb-truck.jpg', 'Асфальтная крошка в нашем самосвале'],
    ],
    blocks: [
      {
        id: 'dvor', title: 'Двор, въезд и площадка у дома', cols: 3,
        sub: 'Слой и основание зависят от того, что будет ездить по двору.',
        items: [
          { k: 'Въезд', t: 'Въезд с улицы до ворот', p: 'Крошка держит легковую машину и не расползается под колёсами, как щебень.' },
          { k: 'Площадка', t: 'Площадка под машину', p: 'Стоянка у дома или у бани. После укатки почти не пылит.' },
          { k: 'Двор', t: 'Двор и дорожки вокруг дома', p: 'Для дорожек слой тоньше, для двора с машиной толще. Толщину назовём на замере.' },
          { k: 'Отдельно', t: 'Отмостка, бордюры, водоотвод', gap: 'asf-extra', draft: 'Отмостку не делаем, бордюры и водоотвод уточняем.' },
        ],
      },
      {
        id: 'dacha', title: 'Дорога на даче', cols: 3,
        sub: 'Подъезд от калитки до дома и дорога между участками.',
        items: [
          { k: 'Площадь', t: `От ${min}${nb}м²`, p: `Это участок 10 × ${dec(min / 10)} м: двор с въездом и площадкой.` },
          { k: 'Соседи', t: 'Можно объединиться', p: 'Соседи по улице или по СНТ могут заказать укладку вместе — площадь наберётся быстрее.' },
          { k: 'Заезд', t: 'Нужен заезд для самосвала и катка', p: 'Техника должна проехать к месту укладки:', gap: 'asf-tech', draft: 'ширину заезда уточняем.' },
        ],
      },
    ],
    faq: [
      ...faqShared,
      { q: `Что делать, если участок меньше ${min} м²?`, a: `Объединитесь с соседями или возьмите крошку от ${N.matMinT} т и уложите сами. Въезд 4 × ${dec(min / 4)} м уже набирает минимум.` },
      { q: 'Не будет ли луж и как отвести воду?', a: 'Двору и дорожке дают уклон от дома, чтобы вода уходила на газон или в канаву. Какой уклон нужен на вашем участке, скажем на замере.' },
      { q: 'Ворота уже стоят — пройдёт ли техника?', a: 'Укладчику, самосвалу и катку нужен заезд на участок.', gap: 'asf-tech', draft: 'Ширину заезда уточняем.' },
      { q: 'Нужно ли убирать дёрн и грунт?', a: 'Да, под основание делают корыто глубиной 20–30 см. Снимем дёрн, вывезем грунт и засыплем щебень.', gap: 'asf-base', draft: 'Основание делаем по расчёту.' },
      { q: 'Пылит ли двор из крошки?', a: ans.dust, gap: 'asf-tech', draft: 'На дорогах и стоянках проливаем эмульсией.' },
    ],
  },
  territorii: {
    href: `${AS}territorii/`, name: 'Территории', service: 'Асфальтирование территорий и парковок',
    title: 'Асфальтирование территории и парковки в Москве и области | ТАНДЕМ',
    description: `Асфальтируем территории, площадки и парковки: горячий асфальт под грузовики, крошка для проездов. Основание из своего щебня, цены с НДС.`,
    h1: 'Асфальтирование территорий, площадок и парковок',
    lead: 'Кладём горячий асфальт и асфальтовую крошку на территориях предприятий, у складов и ангаров, на стоянках и площадках. Под грузовики — асфальт, для второстепенных проездов хватит крошки.',
    choice: {
      title: 'Асфальт или крошка для территории', sub: 'Выбор зависит от того, какие машины будут ездить.',
      items: [
        { k: 'Горячий асфальт', t: 'Под грузовики и фуры', p: 'Для постоянного потока тяжёлых машин: подъезды к складу, стоянки, площадки.', price: 'hot', gap: 'asf-tech', draft: 'Под грузовики — два слоя на толстом основании.' },
        { k: 'Крошка', t: 'Второстепенные проезды', p: 'Временные дороги и проезды без постоянного потока тяжёлых машин. Дешевле и быстрее.', price: 'crumb' },
      ],
    },
    photo: ['work-asphalt-lane.jpg', 'Готовая дорога на территории склада'],
    works: [
      ['work-asphalt-base.jpg', 'Основание из щебня укатано катком — на него кладут крошку'],
      ['work-asphalt-layer.jpg', 'Проверяем толщину слоя'],
      ['work-asphalt-crumb-truck.jpg', 'Асфальтная крошка в нашем самосвале'],
    ],
    blocks: [{
      id: 'parkovka', title: 'Территории, подъезды и стоянки', cols: 3,
      sub: 'Площадки и проезды предприятий, складов и ангаров.',
      items: [
        { k: 'Территория', t: 'Территория предприятия', p: 'Проезды между зданиями, площадки у цехов и административных зданий.' },
        { k: 'Склад', t: 'Подъезд к складу и ангару', p: 'Дорога для въезда машин. Под грузовики основание делают толще, слой — в два приёма.' },
        { k: 'Стоянка', t: 'Парковка и площадка', p: 'Стоянка для легковых, площадка под контейнеры.' },
        { k: 'Грузовики', t: layers.truck, p: `Основание — ${layers.truckBase}. Для постоянного потока фур лучше горячий асфальт — его мы тоже кладём.` },
        { k: 'Документы', t: 'Работа с организациями', p: 'Для юрлиц —', gap: 'asf-docs', draft: 'договор, безнал, НДС, акты.' },
      ],
    }],
    faq: [
      ...faqShared,
      { q: 'Что кладут под грузовики — асфальт или крошку?', a: `Под постоянный поток тяжёлых машин — горячий асфальт, мы его кладём. Крошка тоже держит грузовики: для них кладут ${layers.truck}, основание — ${layers.truckBase}.` },
      { q: 'За какой срок уложите большую площадку?', a: 'Срок зависит от площади и погоды, назовём после замера.', gap: 'asf-season', draft: 'Сколько м² в день, уточняем.' },
      { q: 'Делаете ли разметку стоянки?', a: 'Разметка стоянки —', gap: 'asf-extra', draft: 'уточняем при заказе.' },
      { q: 'Можно ли работать, пока склад не останавливается?', a: 'Укладываем частями: одну полосу укатываем, остальная территория остаётся свободной.', gap: 'asf-season', draft: 'Порядок работ согласуем.' },
    ],
  },
};
