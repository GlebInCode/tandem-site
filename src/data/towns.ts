// Waste wave-1 towns + щебень towns (docs/market/cities.md). Pages appear with the town templates.
export const towns = [
  ['Одинцово', 'odincovo'], ['Подольск', 'podolsk'], ['Раменское', 'ramenskoe'], ['Истра', 'istra'],
  ['Пушкино', 'pushkino'], ['Серпухов', 'serpuhov'], ['Чехов', 'chehov'], ['Дмитров', 'dmitrov'],
  ['Мытищи', 'mytishchi'], ['Химки', 'himki'], ['Домодедово', 'domodedovo'], ['Коломна', 'kolomna'],
].map(([name, slug]) => ({ name, href: `/vyvoz-musora/${slug}/` }));
