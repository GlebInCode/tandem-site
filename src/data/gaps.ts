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

  // Разработка котлована (brief razrabotka-kotlovana.md §10, D-120); removal prices are known (soil), digging is not.
  'pit-objects': { section: 'Разработка котлована', q: '3–4 объекта по котлованам: где, размеры, сколько м³, сколько смен, фото экскаватора в работе (блок «Наши объекты» пока скрыт).', draft: 'объекты — от клиента' },

  // Грунт с мусором (brief grunt-s-musorom.md §5).
  'gm-photo': { section: 'Вывоз грунта', q: 'Есть ли фото погрузки грунта с бетоном или кирпичом (для блока «грунт с мусором»)? Сейчас там чертёж.', draft: 'чертёж вместо фото' },
  // Фотографии (D-127, plan docs/site/photo-slots.md): places on the pages that wait for a client photo, shown by <PhotoSlot>.
  // Shoot: daylight, phone horizontal, ≥ 2000 px, originals as files (Telegram «как документ»), no people's faces or car plates.
  'ph-gv-520': { section: 'Фотографии', q: 'Гравийный щебень 5–20 крупно (горсть или с монетой) — мелкая фракция для бетона.', draft: 'гравийный щебень 5–20 крупно' },
  'ph-zg-docs': { section: 'Фотографии', q: 'Талон или акт утилизации грунта на столе (реквизиты заказчика закрыть). Можно ли показать на сайте?', draft: 'талон или акт утилизации грунта' },

  // Щебень гранитный (brief shcheben-granit.md §10): drafts = what the pages show until the client answers.
  'gr-tammisuo': { section: 'Щебень гранитный', q: '«Таммисуо» в прайсе у гранитного щебня 20–40 — это карьер? Чем он отличается от серого и розового 20–40 (цвет, прочность)? Как подписать на сайте?', draft: 'вид 20–40 из прайса, цена как у серого и розового' },
  'gr-photo': { section: 'Щебень гранитный', q: 'На фото 22.03.38 (тёмный мелкий камень) и видео 22.03.37 — это гранитный щебень? Какая фракция?', draft: 'тёмный мелкий камень: на сайте не используем' },
  'gr-2-5': { section: 'Щебень гранитный', q: 'Продаёте гранитный щебень (крошку) 2–5 мм? Его ищут около 220 раз в месяц. Цена за тонну?', draft: 'в прайсе нет, на странице не показываем' },
  'gr-truck': { section: 'Щебень гранитный', q: 'Сколько тонн гранитного щебня входит в машину 20 м³ — так же около 15 т, как известняк и гравий?', draft: 'вес рейса ориентировочный, точнее скажем при заказе' },

  // Отсев (brief otsev.md §10): drafts = what the page shows until the client answers.
  'ots-density': { section: 'Отсев', q: 'Сколько тонн отсева в 1 м³ (гранитный, гравийный) и сколько тонн входит в самосвал 20 м³ — так же около 15 т, как щебень?', draft: '≈ 1,4–1,5 т/м³, машина ≈ 15 т' },
  'ots-gravel-fr': { section: 'Отсев', q: 'Гравийный отсев — какой фракции (0–5, 0–10)?', draft: 'фракцию уточняем при заказе' },
  'ots-fractions': { section: 'Отсев', q: 'Есть ли гранитный отсев 2–5 или 1–5 (его берут для дорожек)? Цена за тонну?', draft: 'в прайсе нет, на странице не показываем' },
  'ots-photo': { section: 'Отсев', q: 'Есть фото или видео отсева (куча, в кузове, на объекте)? Тёмный мелкий камень на фото 22.03.38 — это отсев?', draft: 'без фото' },
  'ots-concrete': { section: 'Отсев', q: 'Продаёте бетонный (вторичный) отсев? Цена за тонну?', draft: 'в прайсе нет, на странице не показываем' },

} satisfies Record<string, GapInfo>;

export type GapId = keyof typeof gaps;
