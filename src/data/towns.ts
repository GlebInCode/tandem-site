// Waste wave-1 towns + щебень towns (docs/market/cities.md). Pages appear with the town templates.
export const towns = [
  ['Одинцово', 'odincovo'], ['Подольск', 'podolsk'], ['Раменское', 'ramenskoe'], ['Истра', 'istra'],
  ['Пушкино', 'pushkino'], ['Серпухов', 'serpuhov'], ['Чехов', 'chehov'], ['Дмитров', 'dmitrov'],
  ['Мытищи', 'mytishchi'], ['Химки', 'himki'], ['Домодедово', 'domodedovo'], ['Коломна', 'kolomna'],
].map(([name, slug]) => ({ name, href: `/vyvoz-musora/${slug}/` }));

// Soil-removal towns by Wordstat demand (brief vyvoz-grunta.md §1). Town pages come with the waste-town template.
export const soilTowns = [
  ['Подольск', 'podolsk'], ['Одинцово', 'odincovo'], ['Химки', 'himki'], ['Мытищи', 'mytishchi'], ['Домодедово', 'domodedovo'],
  ['Зеленоград', 'zelenograd'], ['Истра', 'istra'], ['Чехов', 'chehov'], ['Люберцы', 'lyubercy'],
].map(([name, slug]) => ({ name, href: `/vyvoz-grunta/${slug}/` }));

// Щебень × town pages, wave 2 (docs/market/cities.md).
export const gravelTowns = [
  ['Домодедово', 'domodedovo'], ['Раменское', 'ramenskoe'], ['Подольск', 'podolsk'], ['Коломна', 'kolomna'], ['Серпухов', 'serpuhov'],
  ['Истра', 'istra'], ['Чехов', 'chehov'], ['Пушкино', 'pushkino'], ['Дмитров', 'dmitrov'],
].map(([name, slug]) => ({ name, href: `/nerudnye-materialy/shcheben/${slug}/` }));

// «География доставки» on the materials hub (meeting 2026-12-03, M33; pattern platon-beton.ru): towns by Wordstat demand
// (docs/market/cities.md). Towns with a page in gravelTowns get a link; the rest are plain text until their pages exist.
export const deliveryTowns = ['Домодедово', 'Раменское', 'Подольск', 'Коломна', 'Серпухов', 'Истра', 'Чехов', 'Пушкино', 'Дмитров',
  'Ногинск', 'Воскресенск', 'Сергиев Посад', 'Одинцово', 'Наро-Фоминск', 'Видное', 'Ступино', 'Егорьевск', 'Жуковский', 'Мытищи',
  'Королёв', 'Балашиха', 'Люберцы', 'Химки', 'Красногорск', 'Солнечногорск', 'Клин', 'Электросталь', 'Зеленоград'];
