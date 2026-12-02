// Facts only the client can give (build step 1, D-55: docs/project/build-step-1.md).
// Each gap is shown on the page by <Gap id="…"> (yellow mark) and listed on /probely/ — that list is the client question batch.
// When the client answers: put the value in docs/project/prices.md → prices.ts (prices) or client-facts.md (facts),
// replace the <Gap> on the page with the real text, delete the entry here.

export type GapInfo = {
  section: string; // group on /probely/
  q: string;       // question to the client, in Russian
  draft?: string;  // what the page shows until the answer comes
};

export const gaps = {
  // Общее
  legal: { section: 'Общее', q: 'Реквизиты для подвала сайта: полное название ООО, ИНН, ОГРН.', draft: 'ООО …, ИНН …, ОГРН …' },
  'base-address': { section: 'Общее', q: 'Адрес базы / площадки с техникой. Площадка на фото с техникой — ваша?', draft: 'адрес базы' },
  'fleet-size': { section: 'Общее', q: 'Сколько машин в парке и каких (самосвалы, контейнеровозы, погрузчики)?', draft: 'N' },
  'licence-no': { section: 'Общее', q: 'Номер лицензии на отходы и что в неё входит (виды работ, классы опасности).', draft: '№' },
  'work-captions': { section: 'Общее', q: 'Подписи к фото работ на главной: где, когда, какой объём.', draft: 'подписи к фото — от клиента' },

  // Вывоз мусора
  'loading-price': { section: 'Вывоз мусора', q: 'Цена погрузки для каждой машины: Газель, контейнеры 8 / 20 / 27 м³, самосвалы 20 / 30 м³.', draft: 'цена по машинам' },

  // Нерудные материалы
  vat: { section: 'Нерудные материалы', q: 'Цены на материалы — с НДС или без? Работаете с НДС и без НДС?', draft: 'с НДС?' },
  'delivery-price': { section: 'Нерудные материалы', q: 'Цена доставки материалов за рейс по городам или зонам.', draft: 'цена за рейс по городам' },

  // Вывоз снега
  'snow-price': { section: 'Вывоз снега', q: 'Цена вывоза снега за рейс с погрузкой: самосвал 20 м³ и 30 м³. Или цена за м³?', draft: '… ₽' },
  'snow-season': { section: 'Вывоз снега', q: 'Договор на сезон: как считаете (по рейсам, абонентская плата, график), за сколько приезжаете по вызову?', draft: 'условия' },
  'snow-loader': { section: 'Вывоз снега', q: 'Чем грузите снег: фронтальный погрузчик, экскаватор-погрузчик, мини-погрузчик для дворов? Сколько единиц?', draft: 'тип погрузчика' },
  'snow-dump': { section: 'Вывоз снега', q: 'Куда вывозите снег: снегосплавные пункты Москвы, полигоны в области? Даёте талоны или акты? Входит ли приём снега в цену рейса?', draft: 'пункт приёма снега' },
  'snow-cleaning': { section: 'Вывоз снега', q: 'Расчищаете территорию (сгребание снега техникой) или только грузите и вывозите? Есть ли почасовая работа техники и её цена?', draft: 'уточняется' },
  'snow-leadtime': { section: 'Вывоз снега', q: 'Через сколько часов приезжаете после заявки зимой, в снегопад?', draft: 'N часов' },
  'snow-min': { section: 'Вывоз снега', q: 'Минимальный заказ по снегу: от одного рейса?', draft: 'уточняется' },
  'snow-objects': { section: 'Вывоз снега', q: 'Фото работ по снегу и 2–3 объекта: где, сколько рейсов, разово или по договору.', draft: 'фото и объекты — от клиента' },
} satisfies Record<string, GapInfo>;

export type GapId = keyof typeof gaps;
