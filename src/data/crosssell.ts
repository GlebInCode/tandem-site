// Cross-sell cards of OtherServices (D-168): photo + price per target page, one place.
// Price = the one the menu shows for that page (data/nav.ts, menuPriceOf); pages the menu does not list (fraction pages, sand subpages, anchors)
// take the «от» price their own page shows, built from prices.ts below. A href without photo or price throws at build time, so a new link in OtherServices cannot ship half-filled.
// Photos: real client photos from public/img (media-catalog); no drawings. otsev / pgs / shchps have no photo of their own yet: neighbouring material shots.
import { P, catalog, groupMin, rub } from './prices';
import { menuPriceOf } from './nav';

export type Cross = { img: string; price?: string; ask?: 'по запросу' | 'по заявке' };
const M = '/nerudnye-materialy/', W = '/vyvoz-musora/', A = '/asfaltirovanie/', G = '/vyvoz-grunta/';

const photo: Record<string, string> = {
  [M]: 'work-limestone-tonar.jpg',
  [`${M}shcheben/`]: 'mat/shchebenGranite.webp',
  [`${M}shcheben/granitnyj/`]: 'mat/shchebenGranite.webp',
  [`${M}shcheben/granitnyj/5-20/`]: 'mat/shchebenGranite.webp',
  [`${M}shcheben/granitnyj/20-40/`]: 'mat/shchebenGranite.webp',
  [`${M}shcheben/gravijnyj/`]: 'mat/shchebenGravel.webp',
  [`${M}shcheben/gravijnyj/5-20/`]: 'mat/shchebenGravel.webp',
  [`${M}shcheben/gravijnyj/20-40/`]: 'mat/shchebenGravel.webp',
  [`${M}shcheben/izvestnyakovyj/`]: 'mat/shchebenLimestone.webp',
  [`${M}shcheben/izvestnyakovyj/20-40/`]: 'mat/shchebenLimestone.webp',
  [`${M}shcheben/vtorichnyj/`]: 'work-recycled-closeup.jpg',
  [`${M}pesok/`]: 'work-sand-tipping.jpg',
  [`${M}pesok/karernyj/`]: 'work-sand-quarry.jpg',
  [`${M}pesok/mytyj/`]: 'work-sand-washing.jpg',
  [`${M}otsev/`]: 'work-granite-hand.jpg',
  [`${M}pgs/`]: 'work-gravel-plot.jpg',
  [`${M}shchps/`]: 'work-loader-kamaz.jpg',
  [`${M}asfaltnaya-kroshka/`]: 'work-crumb-pile.jpg',
  [`${M}chernozem/`]: 'work-chernozem-plot.jpg',
  [`${M}plodorodnyj-grunt/`]: 'work-soil-screening.jpg',
  [W]: 'work-skip-bags.jpg',
  [`${W}kontejner-8-m3/`]: 'work-skip-yard-bags.jpg',
  [`${W}kontejner-20-m3/`]: 'work-bigcont-plot.jpg',
  [`${W}kontejner-27-m3/`]: 'work-container-garden.jpg',
  [`${W}gazel/`]: 'work-night-loading.jpg', // P07 until the client sends Gazelle photos (gap gazel-photos, design-v2.md)
  [`${W}samosvalom/`]: 'work-grab-yard.jpg',
  [`${W}iz-kvartiry/`]: 'work-skip-boards.jpg',
  [`${W}s-gruzchikami/`]: 'work-bags-plot.jpg',
  [`${W}mebel/`]: 'work-plot-clearing.jpg',
  [`${W}boj-betona/`]: 'work-skip-bricks.jpg',
  '#zayavka': 'work-skip-boards.jpg',
  [G]: 'work-soil-loading.jpg',
  [`${G}zagryaznennyj/`]: 'work-soil-bulldozer.jpg',
  '/vyvoz-snega/': 'snow-loading.jpg',
  '/razrabotka-kotlovana/': 'work-pit-dug.jpg',
  '/razrabotka-kotlovana/#transhei': 'work-trench-backhoe.jpg',
  [A]: 'work-asphalt-paving.jpg',
  [`${A}kroshkoj/`]: 'work-asphalt-crumb-truck.jpg',
  [`${A}snt/`]: 'work-asphalt-lane.jpg',
  [`${A}uchastok/`]: 'work-asphalt-plot-base.jpg',
  [`${A}territorii/`]: 'work-asphalt-finished.jpg',
  '/utilizaciya-opasnyh-othodov/': 'work-drums-workshop.jpg',
  '/utilizaciya-opasnyh-othodov/promyshlennye-othody/': 'work-industrial-truck.jpg',
};

// Lowest price of the catalog rows with these IDs, «от … ₽/т» (the fraction page's own «от» price).
const rows = (unit: string, ...ids: string[]) => `от ${rub(Math.min(...catalog.flatMap(g => g.rows).filter(r => ids.includes(r.id)).map(r => r.price!)))} ₽${unit}`;
// Pages the menu does not list: price of the page itself.
const own: Record<string, Pick<Cross, 'price' | 'ask'>> = {
  [`${M}shcheben/granitnyj/5-20/`]: { price: rows('/т', 'gr5_20_3', 'gr5_20_2') },
  [`${M}shcheben/granitnyj/20-40/`]: { price: rows('/т', 'gr20_40t', 'gr20_40p', 'gr20_40g') },
  [`${M}shcheben/gravijnyj/5-20/`]: { price: rows('/т', 'gv5_20') },
  [`${M}shcheben/gravijnyj/20-40/`]: { price: rows('/т', 'gv20_40') },
  [`${M}shcheben/izvestnyakovyj/20-40/`]: { price: rows('/т', 'lm20_40') },
  [`${M}pesok/karernyj/`]: { price: rows('/т', 'snd_quarry') },
  [`${M}pesok/mytyj/`]: { price: rows('/т', 'snd_washed', 'snd_washed_fine') },
  [`${M}otsev/#granitnyj`]: { price: rows('/т', 'ots_gray', 'ots_pink') },
  [`${M}otsev/#gravijnyj`]: { price: rows('/т', 'ots_gravel') },
  [`${M}shcheben/`]: { price: `от ${rub(Math.min(...['shchebenGranite', 'shchebenGravel', 'shchebenLimestone'].map(groupMin)))} ₽/т` }, // cheapest of the three stones (recycled is «по запросу»)
  [M]: { price: `от ${rub(Math.min(...catalog.filter(g => g.section !== 'soil').flatMap(g => g.rows).filter(r => r.price !== null).map(r => r.price!)))} ₽/т` }, // cheapest material per tonne
  [W]: { price: `от ${rub(P.gazel)} ₽ за рейс` }, // the hub's price card starts with the Gazelle
  [A]: { ask: 'по запросу' }, // hot asphalt: no price yet (gap asf-hot-price)
  '/utilizaciya-opasnyh-othodov/': { ask: 'по заявке' }, // priced per case, as its sub-page and the menu say
  '#zayavka': { price: `от ${rub(P.floorDemolition)} ₽ за м²` }, // «Демонтаж полов с вывозом» on /vyvoz-musora/ (its own card shows the same)
};

export function crossOf(href: string): Cross {
  const img = photo[href] ?? photo[href.split('#')[0]];
  const pr = own[href] ?? menuPriceOf(href) ?? menuPriceOf(href.split('#')[0]);
  if (!img) throw new Error(`crosssell: no photo for «${href}» (add it to src/data/crosssell.ts)`);
  if (!pr) throw new Error(`crosssell: no price for «${href}» (menu price in nav.ts or own price in crosssell.ts)`);
  return { img: `/img/${img}`, ...pr };
}
