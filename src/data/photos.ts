// Material photos for the price list (design v3, D-58): group id → image path under public/.
// Files: public/img/mat/<groupId>.webp (close-up, 4:3, 320×240) from the client's shots; until then the slot is a gap.
// Meeting 2026-12-03 (M15–M21): P03 granite (thumb = close crop of the pile from work-loader-gravel.jpg, 2026-12-04), P25 limestone (close crop without the «МОСКВА» sign, 2026-12-04), P36 gravel, P37 recycled, P35 washed sand (group «Песок»), P23 asphalt crumb (crop without the person and car, 2026-12-04).
// 2026-12-09: shchebenRecycled recropped to a pile close-up from P37 (480×360); the old wide yard crop shchebenRecycled.webp is unused now.
export const matThumbs: Partial<Record<string, string>> = {
  shchebenGranite: '/img/mat/shchebenGranite.webp', shchebenLimestone: '/img/mat/shchebenLimestone.webp',
  shchebenGravel: '/img/mat/shchebenGravel.webp', shchebenRecycled: '/img/mat/shchebenRecycledClose.webp',
  pesok: '/img/mat/pesok.webp', asfalt: '/img/mat/asfalt.webp',
};
