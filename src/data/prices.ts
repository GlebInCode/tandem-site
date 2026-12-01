// Prices «from», as on the client's site on 2026-11-01. One source for the home page and future service pages.
export const pricesDate = '1 ноября 2026';

export const heroPrices = [
  { name: 'Песок карьерный', price: '600 ₽/т', href: '/nerudnye-materialy/pesok/karernyj/' },
  { name: 'Щебень', price: '1 900 ₽/т', href: '/nerudnye-materialy/shcheben/' },
  { name: 'ПГС', price: '1 450 ₽/т', href: '/nerudnye-materialy/pgs/' },
  { name: 'Вывоз мусора Газелью', price: '8 000 ₽', href: '/vyvoz-musora/gazel/' },
  { name: 'Контейнер 8 м³', price: '9 000 ₽', href: '/vyvoz-musora/kontejner-8-m3/' },
  { name: 'Вывоз грунта', price: '900 ₽/м³', href: '/vyvoz-grunta/' },
];

export const materials = [
  { name: 'Щебень гранитный', price: '2 900', href: '/nerudnye-materialy/shcheben/granitnyj/' },
  { name: 'Щебень гравийный', price: '2 600', href: '/nerudnye-materialy/shcheben/gravijnyj/' },
  { name: 'Щебень известняковый', price: '1 900', href: '/nerudnye-materialy/shcheben/izvestnyakovyj/' },
  { name: 'Песок карьерный', price: '600', href: '/nerudnye-materialy/pesok/karernyj/' },
  { name: 'Песок мытый', price: '1 100', href: '/nerudnye-materialy/pesok/mytyj/' },
  { name: 'ПГС', price: '1 450', href: '/nerudnye-materialy/pgs/' },
  { name: 'Отсев', price: '1 250', href: '/nerudnye-materialy/otsev/' },
];

// `drawing` = file name in src/drawings/ (small vehicle icon).
export const vehicles = [
  { name: 'Газель', note: 'кузов до 12 м³', price: '8 000', drawing: 'mini-gazelle', href: '/vyvoz-musora/gazel/' },
  { name: 'Контейнер 8 м³', price: '9 000', drawing: 'mini-skip-8', href: '/vyvoz-musora/kontejner-8-m3/' },
  { name: 'Самосвал 20 м³', price: '20 000', drawing: 'mini-dump-20' },
  { name: 'Контейнер 20 м³', price: '28 000', drawing: 'mini-container-20', href: '/vyvoz-musora/kontejner-20-27-m3/' },
  { name: 'Самосвал 30 м³', price: '30 000', drawing: 'mini-dump-30' },
  { name: 'Контейнер 27 м³', price: '32 000', drawing: 'mini-container-27', href: '/vyvoz-musora/kontejner-20-27-m3/' },
];
