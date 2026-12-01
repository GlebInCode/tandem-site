// Prices «from», client price list of 2026-11-01; container 9 m³ from 12 000 ₽ (client, 2026-12-01). One source for the home page and future service pages.
export const pricesDate = '1 ноября 2026';

type Row = { name: string; price: string; href?: string; note?: string; draw?: string };

// First screen card: two groups, units in the group title.
export const heroGroups: { title: string; rows: Row[] }[] = [
  { title: 'Нерудные материалы, за тонну', rows: [
    { name: 'Песок карьерный', price: '600 ₽/т', href: '/nerudnye-materialy/pesok/karernyj/' },
    { name: 'Щебень', price: '1 900 ₽/т', href: '/nerudnye-materialy/shcheben/' },
    { name: 'ПГС', price: '1 450 ₽/т', href: '/nerudnye-materialy/pgs/' },
  ]},
  { title: 'Вывоз мусора, за рейс', rows: [
    { name: 'Газель, до 12 м³', price: '8 000 ₽', href: '/vyvoz-musora/gazel/' },
    { name: 'Контейнер 9 м³', price: '12 000 ₽', href: '/vyvoz-musora/kontejner-8-m3/' },
    { name: 'Грунт', price: '900 ₽/м³', href: '/vyvoz-grunta/' },
  ]},
];

export const materials: Row[] = [
  { name: 'Щебень гранитный', note: '5–20, 20–40, 40–70 мм', price: '2 900 ₽/т', href: '/nerudnye-materialy/shcheben/granitnyj/' },
  { name: 'Щебень гравийный', note: '5–20, 20–40, 40–70 мм', price: '2 600 ₽/т', href: '/nerudnye-materialy/shcheben/gravijnyj/' },
  { name: 'Щебень известняковый', note: '5–20, 20–40, 40–70 мм', price: '1 900 ₽/т', href: '/nerudnye-materialy/shcheben/izvestnyakovyj/' },
  { name: 'Песок карьерный', price: '600 ₽/т', href: '/nerudnye-materialy/pesok/karernyj/' },
  { name: 'Песок мытый', price: '1 100 ₽/т', href: '/nerudnye-materialy/pesok/mytyj/' },
  { name: 'ПГС', note: '30%, обогащённая 50%', price: '1 450 ₽/т', href: '/nerudnye-materialy/pgs/' },
  { name: 'Отсев', price: '1 250 ₽/т', href: '/nerudnye-materialy/otsev/' },
];

export const vehicles: Row[] = [
  // Order: Gazelle, containers, dump trucks (client, 2026-12-01).
  { name: 'Газель', note: 'кузов до 12 м³', price: '8 000 ₽', href: '/vyvoz-musora/gazel/', draw: 'gazelle' },
  { name: 'Контейнер 9 м³', price: '12 000 ₽', href: '/vyvoz-musora/kontejner-8-m3/', draw: 'skip-9' },
  { name: 'Контейнер 20 м³', price: '28 000 ₽', href: '/vyvoz-musora/kontejner-20-27-m3/', draw: 'container-20' },
  { name: 'Контейнер 27 м³', price: '32 000 ₽', href: '/vyvoz-musora/kontejner-20-27-m3/', draw: 'container-27' },
  { name: 'Самосвал 20 м³', price: '20 000 ₽', draw: 'dump-truck-debris' },
  { name: 'Самосвал 30 м³', price: '30 000 ₽', draw: 'dump-truck-30' },
];
