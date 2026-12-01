// Prices «from», client price list of 2026-11-01. One source for the home page and future service pages.
export const pricesDate = '1 ноября 2026';

type Row = { name: string; price: string; href?: string; note?: string };

// First screen card: two groups, units in the group title.
export const heroGroups: { title: string; rows: Row[] }[] = [
  { title: 'Материалы, за тонну', rows: [
    { name: 'Песок карьерный', price: '600 ₽', href: '/nerudnye-materialy/pesok/karernyj/' },
    { name: 'Щебень', price: '1 900 ₽', href: '/nerudnye-materialy/shcheben/' },
    { name: 'ПГС', price: '1 450 ₽', href: '/nerudnye-materialy/pgs/' },
  ]},
  { title: 'Вывоз, за рейс', rows: [
    { name: 'Газель, до 12 м³', price: '8 000 ₽', href: '/vyvoz-musora/gazel/' },
    { name: 'Контейнер 8 м³', price: '9 000 ₽', href: '/vyvoz-musora/kontejner-8-m3/' },
    { name: 'Грунт, за м³', price: '900 ₽', href: '/vyvoz-grunta/' },
  ]},
];

export const materials: Row[] = [
  { name: 'Щебень гранитный', note: '5–20, 20–40, 40–70 мм', price: '2 900 ₽', href: '/nerudnye-materialy/shcheben/granitnyj/' },
  { name: 'Щебень гравийный', note: '5–20, 20–40, 40–70 мм', price: '2 600 ₽', href: '/nerudnye-materialy/shcheben/gravijnyj/' },
  { name: 'Щебень известняковый', note: '5–20, 20–40, 40–70 мм', price: '1 900 ₽', href: '/nerudnye-materialy/shcheben/izvestnyakovyj/' },
  { name: 'Песок карьерный', price: '600 ₽', href: '/nerudnye-materialy/pesok/karernyj/' },
  { name: 'Песок мытый', price: '1 100 ₽', href: '/nerudnye-materialy/pesok/mytyj/' },
  { name: 'ПГС', note: '30%, обогащённая 50%', price: '1 450 ₽', href: '/nerudnye-materialy/pgs/' },
  { name: 'Отсев', price: '1 250 ₽', href: '/nerudnye-materialy/otsev/' },
];

export const vehicles: Row[] = [
  { name: 'Газель', note: 'кузов до 12 м³', price: '8 000 ₽', href: '/vyvoz-musora/gazel/' },
  { name: 'Контейнер 8 м³', price: '9 000 ₽', href: '/vyvoz-musora/kontejner-8-m3/' },
  { name: 'Самосвал 20 м³', price: '20 000 ₽' },
  { name: 'Контейнер 20 м³', price: '28 000 ₽', href: '/vyvoz-musora/kontejner-20-27-m3/' },
  { name: 'Самосвал 30 м³', price: '30 000 ₽' },
  { name: 'Контейнер 27 м³', price: '32 000 ₽', href: '/vyvoz-musora/kontejner-20-27-m3/' },
];
