// Facts only the client can give (build step 1, D-55: docs/project/build-step-1.md).
// Each gap is shown on the page by <Gap id="…"> (yellow mark) and listed on /probely/ — that list is the client question batch.
// When the client answers: put the value in docs/project/prices.md → prices.ts (prices) or client-facts.md (facts),
// replace the <Gap> on the page with the real text, delete the entry here.

export type GapInfo = {
  section: string; // group on /probely/
  q: string;       // question to the client, in Russian
  draft?: string;  // what the page shows until the answer comes
};

// Gaps the client did not answer and the user declined for now (D-107, 2026-12-06) were deleted here; their list with
// what the pages show instead is in docs/project/client-facts.md → «Declined for now».
export const gaps = {
  // Вывоз мусора (briefs gazel.md, s-gruzchikami.md, krupnogabaritnyj.md §9); drafts = market norm until the client answers.
  'gazel-photos': { section: 'Вывоз мусора', q: 'Фото вашей Газели: сбоку целиком и кузов изнутри (сейчас на странице только чертёж — прежние фото не подошли).', draft: 'фото Газели' },
  'loaders-scope': { section: 'Вывоз мусора', q: 'Кроме квартир — выносите мусор из офисов, складов, подвалов, чердаков, гаражей? Можно вечером и в выходные? Разбираете шкафы и кровати перед выносом (свой инструмент)? Грузчики штатные?', draft: 'офисы, склады, подвалы, гаражи; разберём мебель перед выносом' },
  'bulky-item': { section: 'Вывоз мусора', q: 'Вывоз одного-двух предметов (диван, шкаф, холодильник) — тоже от 8 000 ₽ или дешевле? (Что в Газель входит 8 м³ разобранной мебели — уже знаем.)', draft: 'от 3 500 ₽' },
  'bulky-appliances': { section: 'Вывоз мусора', q: 'Берёте холодильники, стиральные машины, плиты, чугунные ванны, пианино? Цена как за мебель или дешевле? Отключаете технику, демонтируете ванну, распиливаете? Сколько грузчиков на пианино и какая доплата?', draft: 'технику, ванны и пианино вывозим, ванну демонтируем' },
  'waste-objects': { section: 'Вывоз мусора', q: '3–5 объектов по вывозу мусора: что за объект, город, объём, какой машиной, фото.', draft: 'объекты — от клиента' },

  // Утилизация опасных отходов
  'haz-min': { section: 'Утилизация опасных отходов', q: 'Минимальный объём для вывоза. В какой упаковке забираете: бочки, еврокубы, биг-бэги, навалом? Даёте свою тару?', draft: 'уточняется' },
  'haz-disposal': { section: 'Утилизация опасных отходов', q: 'Обезвреживаете и утилизируете сами (своя установка, площадка) или передаёте на лицензированный объект? Можно ли назвать партнёров?', draft: 'уточняется' },
  'haz-objects': { section: 'Утилизация опасных отходов', q: '2–3 объекта: какое предприятие (отрасль), какие отходы, объём, фото. Можно ли указывать названия клиентов?', draft: 'объекты — от клиента' },

  // Нерудные материалы: известняковый щебень (brief shcheben-izvestnyak.md §10, D-112); drafts = market ranges.
  'lm-specs': { section: 'Нерудные материалы', q: 'Пришлите паспорт качества на известняковый щебень 5-20, 20-40, 40-70 (фото или PDF): марка, лещадность, морозостойкость, насыпная плотность. Можно выложить паспорт на сайт?', draft: 'типичные значения для известнякового щебня' },
  'lm-fractions': { section: 'Нерудные материалы', q: 'Есть ли кроме 5-20, 20-40, 40-70 другие фракции известнякового щебня (10-20, 70-150) и известняковый отсев?', draft: 'только 5-20, 20-40, 40-70' },
  'lm-truck': { section: 'Нерудные материалы', q: 'Сколько тонн известнякового щебня 20-40 входит в ваш 3-осный и 4-осный самосвал (около 15 и 25 т?) — для примера «цена машины» на сайте.', draft: 'около 15 и 25 т' },
} satisfies Record<string, GapInfo>;

export type GapId = keyof typeof gaps;
