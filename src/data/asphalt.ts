// Data for the asphalt section /asfaltirovanie/ (hub + СНТ, участок, территории): brief docs/pages/briefs/asfaltirovanie.md, D-161.
// TANDEM lays asphalt CRUMB only, never hot asphalt (owner 2026-12-16). Numbers come from prices.ts (crumbLaying, crumbLayingMinM2,
// pitDig, soil) and kroshka.ts (asph via crumbPrice, crumbK, crumbDensity, crumbLayers): nothing is typed here.
// Facts only the client can give are gaps asf-* (data/gaps.ts); page text keeps them inside <Gap>, FAQ items with a gap stay out of FAQPage JSON-LD.
import { P, N, rub, deliveryNote } from './prices';
import { crumbPrice, crumbDensity, crumbDRange, crumbK, crumbLayers, KR } from './kroshka';
import type { FaqItem } from '../components/Faq.astro';
import type { InfoTile } from '../components/waste/InfoTiles.astro';

export const AS = '/asfaltirovanie/';
export type AsId = 'hub' | 'snt' | 'uchastok' | 'territorii';

// Data flag: gap asf-price-incl may answer that the crumb is already inside the laying price → the crumb line leaves the examples.
export const crumbInPrice = false;

const dec = (n: number) => String(n).replace('.', ',');
const nb = ' ';
const min = N.crumbLayingMinM2;

// Worked example from price IDs: laying = m² × crumbLaying; crumb = tonnes × asph, tonnes = m² × layer × crumbK × crumbDensity (rounded).
export type Example = { id: Exclude<AsId, 'hub'>; t: string; l: number; w: number; cm: number };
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
export const layers = { path: pathRow[1], drive: driveRow[1], truck: truckRow[1], truckBase: truckRow[2] };

export type Block = { id: string; title: string; sub?: string; cols: number; items: InfoTile[] };
export type Page = {
  href: string; name: string; title: string; description: string; h1: string; lead: string;
  photo: [file: string, alt: string]; works: [string, string][];
  blocks: Block[]; faq: FaqItem[]; service: string;
};

const titleTail = `от ${rub(P.crumbLaying)}${nb}₽/м² | ТАНДЕМ`;
const descTail = `укатка катком, от ${min}${nb}м². Цены с НДС.`;

// Two answers every page shows (brief §8): price and minimum area; the hub has the full list below.
export const faqShared: FaqItem[] = [
  { q: 'Сколько стоит асфальтирование крошкой за м²?', a: `Укладка — от ${rub(P.crumbLaying)} ₽/м². Точную сумму назовём после замера.`, gap: 'asf-price-incl', draft: `Крошка — от ${rub(crumbPrice())} ₽/т, считаем отдельно.` },
  { q: 'Какая минимальная площадь?', a: `От ${min} м². Меньше — можно купить крошку от ${N.matMinT} т и уложить самому: цена и калькулятор на странице про крошку.`, more: ['Асфальтная крошка', KR] },
];

const ans = {
  winter: 'Крошку привезём круглый год. Укладывают её при плюсовой температуре в сухую погоду.',
  dust: 'После укатки пыли почти нет. В жару первые недели может пахнуть битумом.',
};

export const faqHub: FaqItem[] = [
  ...faqShared,
  { q: 'Чем крошка отличается от асфальта?', a: 'Крошка — это старый асфальт после фрезы. После укатки битум склеивает слой. Она дешевле горячего асфальта, но под постоянные грузовики нужен именно он. Мы кладём только крошку.' },
  { q: 'Сколько прослужит дорога из крошки?', a: 'При хорошем основании несколько сезонов, а ямы подсыпаются той же крошкой.', gap: 'asf-guarantee', draft: 'Срок гарантии уточняем.' },
  { q: 'Какой нужен слой?', a: `Дорожка — ${layers.path}, подъезд и парковка — ${layers.drive}, дорога для грузовиков — ${layers.truck}. Слой считаем после укатки.` },
  { q: 'Нужно ли основание?', a: 'Да, под крошку кладут щебень 20-40 слоем 15–20 см. На старой грунтовке иногда хватает подсыпки — скажем на замере.', gap: 'asf-base', draft: 'Основание делаем по расчёту.' },
  { q: 'Можно ли укладывать зимой?', a: ans.winter, gap: 'asf-season', draft: 'Сроки работ уточняем.' },
  { q: 'Будет ли пылить?', a: ans.dust, gap: 'asf-tech', draft: 'На дорогах и стоянках проливаем эмульсией.' },
  { q: 'Работаете с юрлицами и СНТ?', a: 'Да, все цены — с НДС.', gap: 'asf-docs', draft: 'Работаем по договору, даём смету и акт.' },
];

const sntPer = (n: number) => rub(Math.round(examples.find(e => e.id === 'snt')!.total / n / 1000) * 1000);

export const pages: Record<Exclude<AsId, 'hub'>, Page> = {
  snt: {
    href: `${AS}snt/`, name: 'СНТ', service: 'Асфальтирование дорог в СНТ крошкой',
    title: `Асфальтирование дорог в СНТ крошкой — ${titleTail}`,
    description: `Асфальтируем дороги в СНТ крошкой своей техникой: своя крошка и щебень, ${descTail}`,
    h1: 'Асфальтирование дорог в СНТ асфальтовой крошкой',
    lead: 'Укладываем асфальтовую крошку на дорогах СНТ своей техникой. Для СНТ это привычное покрытие: дешевле асфальта, после укатки почти не пылит, а ямы засыпают той же крошкой.',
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
        { k: 'Размеры', t: 'Ширина 3–4,5 м, с разъездами', p: 'На длинной дороге нужны разъезды, чтобы встречные машины могли разъехаться.' },
        { k: 'Минимум', t: `От ${min}${nb}м²`, p: `Это около ${Math.round(min / 3.5 / 10) * 10} м дороги шириной 3,5 м. Меньше — привезём крошку, уложите сами.` },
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
      { q: 'Можно ли укладывать зимой?', a: ans.winter, gap: 'asf-season', draft: 'Сроки работ уточняем.' },
    ],
  },
  uchastok: {
    href: `${AS}uchastok/`, name: 'Участок', service: 'Асфальтирование участка и двора крошкой',
    title: `Асфальтирование участка и двора крошкой — ${titleTail}`,
    description: `Асфальтируем двор, въезд и дорогу на участке крошкой своей техникой. Своя крошка и щебень, ${descTail}`,
    h1: 'Асфальтирование участка, двора и дачи асфальтовой крошкой',
    lead: 'Укладываем асфальтовую крошку во дворе, на въезде и на дорожках к дому своей техникой. Крошку и щебень для основания везём свои.',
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
      { q: 'Ворота уже стоят — пройдёт ли техника?', a: 'Самосвалу и катку нужен заезд на участок.', gap: 'asf-tech', draft: 'Ширину заезда уточняем.' },
      { q: 'Нужно ли убирать дёрн и грунт?', a: 'Да, под основание делают корыто глубиной 20–30 см. Снимем дёрн, вывезем грунт и засыплем щебень.', gap: 'asf-base', draft: 'Основание делаем по расчёту.' },
      { q: 'Пылит ли двор из крошки?', a: ans.dust, gap: 'asf-tech', draft: 'На дорогах и стоянках проливаем эмульсией.' },
    ],
  },
  territorii: {
    href: `${AS}territorii/`, name: 'Территории', service: 'Асфальтирование территорий и парковок крошкой',
    title: `Асфальтирование территории и парковки крошкой — ${titleTail}`,
    description: `Асфальтируем территории, площадки и стоянки крошкой своей техникой: своя крошка и щебень, ${descTail}`,
    h1: 'Асфальтирование территорий, площадок и парковок крошкой',
    lead: 'Укладываем асфальтовую крошку на территориях предприятий, у складов и ангаров, на стоянках и площадках своей техникой. Крошку и щебень для основания везём свои.',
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
        { k: 'Грузовики', t: layers.truck, p: `Основание — ${layers.truckBase}. Для постоянного потока фур нужен горячий асфальт, его мы не кладём.` },
        { k: 'Документы', t: 'Работа с организациями', p: 'Для юрлиц —', gap: 'asf-docs', draft: 'договор, безнал, НДС, акты.' },
      ],
    }],
    faq: [
      ...faqShared,
      { q: 'Выдержит ли крошка грузовики?', a: `Для грузовиков кладут ${layers.truck}, основание — ${layers.truckBase}. Под постоянный поток тяжёлых машин нужен горячий асфальт — мы его не кладём.` },
      { q: 'За какой срок уложите большую площадку?', a: 'Срок зависит от площади и погоды, назовём после замера.', gap: 'asf-season', draft: 'Сколько м² в день, уточняем.' },
      { q: 'Делаете ли разметку стоянки?', a: 'Разметка стоянки —', gap: 'asf-extra', draft: 'уточняем при заказе.' },
      { q: 'Можно ли работать, пока склад не останавливается?', a: 'Укладываем частями: одну полосу укатываем, остальная территория остаётся свободной.', gap: 'asf-season', draft: 'Порядок работ согласуем.' },
    ],
  },
};
