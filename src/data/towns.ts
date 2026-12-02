// Waste wave-1 towns + щебень towns (docs/market/cities.md). Pages appear with the town templates.
export const towns = [
  ['Одинцово', 'odincovo'], ['Подольск', 'podolsk'], ['Раменское', 'ramenskoe'], ['Истра', 'istra'],
  ['Пушкино', 'pushkino'], ['Серпухов', 'serpuhov'], ['Чехов', 'chehov'], ['Дмитров', 'dmitrov'],
  ['Мытищи', 'mytishchi'], ['Химки', 'himki'], ['Домодедово', 'domodedovo'], ['Коломна', 'kolomna'],
].map(([name, slug]) => ({ name, href: `/vyvoz-musora/${slug}/` }));

// Щебень × town pages, wave 2 (docs/market/cities.md).
export const gravelTowns = [
  ['Домодедово', 'domodedovo'], ['Раменское', 'ramenskoe'], ['Подольск', 'podolsk'], ['Коломна', 'kolomna'], ['Серпухов', 'serpuhov'],
  ['Истра', 'istra'], ['Чехов', 'chehov'], ['Пушкино', 'pushkino'], ['Дмитров', 'dmitrov'],
].map(([name, slug]) => ({ name, href: `/nerudnye-materialy/shcheben/${slug}/` }));
