// Service area map data (D-128…D-131, prototype design/geography.html, brief docs/pages/briefs/geografiya.md).
// Directions group towns by highway [hyp, check with the client]. Roads are simplified polylines [lat, lon].
// Outline: OpenStreetMap (ODbL), simplified (research/geo-2026-12/osm-boundaries.json) → the map shows «© OpenStreetMap».
import outlineJson from './geo-outline.json';

// Pure data: the browser map script imports this file, so no page globs here (links: geo-links.ts).
export const outline = outlineJson as { oblast: [number, number][]; moscow: [number, number][]; zelenograd: [number, number][] };
export type GeoTown = { name: string; slug: string; lat: number; lon: number };
export type GeoDir = { id: string; name: string; hw: string; roads: [number, number][][]; roadNames: string[]; towns: GeoTown[] };

const t = (name: string, slug: string, lat: number, lon: number): GeoTown => ({ name, slug, lat, lon });

export const dirs: GeoDir[] = [
  { id: 'n', name: 'Север', hw: 'Ленинградское, Дмитровское ш.', roadNames: ['Ленинградское ш.', 'Дмитровское ш.'],
    roads: [[[55.88, 37.45], [55.89, 37.43], [55.99, 37.21], [56.18, 36.98], [56.33, 36.73], [56.5, 36.4]], [[55.91, 37.56], [56.0, 37.52], [56.2, 37.52], [56.345, 37.52], [56.62, 37.42]]],
    towns: [t('Химки', 'himki', 55.89, 37.43), t('Солнечногорск', 'solnechnogorsk', 56.18, 36.98), t('Дмитров', 'dmitrov', 56.345, 37.52), t('Клин', 'klin', 56.33, 36.73)] },
  { id: 'ne', name: 'Северо-восток', hw: 'Ярославское ш.', roadNames: ['Ярославское ш.'],
    roads: [[[55.88, 37.70], [55.91, 37.73], [56.01, 37.85], [56.15, 38.0], [56.30, 38.13], [56.56, 38.3]]],
    towns: [t('Мытищи', 'mytishchi', 55.91, 37.73), t('Королёв', 'korolev', 55.92, 37.82), t('Пушкино', 'pushkino', 56.01, 37.85), t('Сергиев Посад', 'sergiev-posad', 56.30, 38.13)] },
  { id: 'e', name: 'Восток', hw: 'Горьковское, Щёлковское ш.', roadNames: ['Щёлковское ш.', 'Горьковское ш.'],
    roads: [[[55.82, 37.84], [55.92, 38.0], [55.98, 38.3]], [[55.77, 37.84], [55.80, 37.94], [55.83, 38.2], [55.855, 38.44], [55.87, 38.9], [55.86, 39.35]]],
    towns: [t('Балашиха', 'balashiha', 55.80, 37.94), t('Электросталь', 'elektrostal', 55.78, 38.45), t('Ногинск', 'noginsk', 55.855, 38.44)] },
  { id: 'se', name: 'Юго-восток', hw: 'Новорязанское, Егорьевское ш.', roadNames: ['Новорязанское ш.', 'Егорьевское ш.'],
    roads: [[[55.66, 37.83], [55.68, 37.89], [55.60, 38.12], [55.567, 38.23], [55.32, 38.68], [55.10, 38.77], [54.95, 39.05], [54.86, 39.35]], [[55.70, 37.87], [55.62, 38.3], [55.38, 39.04], [55.27, 39.6]]],
    towns: [t('Люберцы', 'lyubercy', 55.68, 37.89), t('Жуковский', 'zhukovskij', 55.60, 38.12), t('Раменское', 'ramenskoe', 55.567, 38.23), t('Воскресенск', 'voskresensk', 55.32, 38.68), t('Егорьевск', 'egorevsk', 55.38, 39.04), t('Коломна', 'kolomna', 55.10, 38.77)] },
  { id: 's', name: 'Юг', hw: 'Каширское, Симферопольское ш.', roadNames: ['Каширское ш.', 'Симферопольское ш.'],
    roads: [[[55.60, 37.72], [55.44, 37.77], [55.15, 37.95], [54.89, 38.08], [54.83, 38.15], [54.62, 38.28]], [[55.575, 37.60], [55.43, 37.545], [55.14, 37.46], [54.915, 37.41], [54.75, 37.5]]],
    towns: [t('Видное', 'vidnoe', 55.55, 37.71), t('Домодедово', 'domodedovo', 55.44, 37.77), t('Подольск', 'podolsk', 55.43, 37.545), t('Чехов', 'chehov', 55.14, 37.46), t('Серпухов', 'serpuhov', 54.915, 37.41), t('Ступино', 'stupino', 54.89, 38.08)] },
  { id: 'w', name: 'Запад', hw: 'Минское, Киевское ш.', roadNames: ['Минское ш.', 'Киевское ш.'],
    roads: [[[55.71, 37.38], [55.68, 37.28], [55.6, 36.9], [55.5, 36.03], [55.55, 35.4]], [[55.63, 37.45], [55.55, 37.1], [55.39, 36.73], [55.24, 36.35]]],
    towns: [t('Одинцово', 'odincovo', 55.68, 37.28), t('Наро-Фоминск', 'naro-fominsk', 55.39, 36.73)] },
  { id: 'nw', name: 'Северо-запад', hw: 'Новорижское, Волоколамское ш.', roadNames: ['Новорижское ш.'],
    roads: [[[55.83, 37.38], [55.82, 37.33], [55.915, 36.86], [56.03, 35.95], [56.06, 35.35]]],
    towns: [t('Красногорск', 'krasnogorsk', 55.82, 37.33), t('Истра', 'istra', 55.915, 36.86)] },
];

// Neighbour regions, labelled in grey outside the border.
export const neighbours: [string, number, number][] = [['Тверская обл.', 56.72, 35.75], ['Ярославская обл.', 57.02, 38.75], ['Владимирская обл.', 56.15, 39.75],
  ['Рязанская обл.', 54.85, 40.05], ['Тульская обл.', 54.3, 37.6], ['Калужская обл.', 54.85, 36.2], ['Смоленская обл.', 55.55, 34.85]];

// Towns labelled on the mini-map and on the phone overview; the first five go into the text line of the compact block.
export const keyTowns = ['Подольск', 'Одинцово', 'Раменское', 'Химки', 'Мытищи', 'Клин', 'Сергиев Посад', 'Коломна', 'Серпухов'];
export const allTowns = dirs.flatMap(d => d.towns);


// Object dots (user 2026-12-09, D-132) [hyp]: the client has worked on many objects, client will not list addresses (delivery batch 2026-12-10, answer 12): dots stay illustrative.
// Until then the map shows an illustrative scatter: clusters [lat, lon, spread km, count], denser in new districts with fresh
// construction (Новая Москва, Некрасовка, Павшино, Бутово…), sparse over the oblast. Replace with real points when the client sends them.
export const objectClusters: [number, number, number, number][] = [
  [55.75, 37.62, 7.5, 30],  // Moscow inside МКАД
  [55.565, 37.47, 4, 14],   // Коммунарка, Сосенское
  [55.61, 37.33, 4, 10],    // Московский, Внуково
  [55.48, 37.30, 4, 5],     // Троицк
  [55.69, 37.92, 3, 9],     // Некрасовка, Люберцы
  [55.64, 37.86, 3, 5],     // Котельники, Дзержинский
  [55.82, 37.33, 3, 8],     // Красногорск, Павшинская пойма
  [55.90, 37.40, 4, 6],     // Химки, Сходня
  [55.92, 37.74, 3, 7],     // Мытищи
  [55.80, 37.96, 4, 7],     // Балашиха
  [55.56, 37.68, 4, 8],     // Видное, Бутово
  [55.68, 37.27, 4, 6],     // Одинцово
  [55.43, 37.55, 4, 5],     // Подольск
  [55.94, 37.51, 3, 4],     // Долгопрудный
  [55.75, 37.86, 3, 4],     // Реутов, Новокосино
  [55.44, 37.77, 4, 3],     // Домодедово
  [55.57, 38.23, 5, 3],     // Раменское
];
export const objectsSpread = 18; // single points across the rest of the oblast
