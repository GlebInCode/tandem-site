// Price string → HTML, the one price markup of the site (D-168): the number strong ink 600 tabular, «от», «₽» and units small grey.
// Wrapper `.pv`, parts `.pu` (global.css). Use with set:html, or the component <Price s=…/>. The wrapper keeps the spoken text identical.
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// «от» before a number; with ₽ in the string also the currency, «₽/т», «₽ за рейс», «₽ в сутки», «₽ в час за грузчика» and the unit after a number (т, м³, м²).
const OT = /(^|[\s(—])(от)[\s\u00a0](?=[\d≈])/g;
const PU = /(^|[\s(—])(от)[\s\u00a0](?=[\d≈])|(₽(?:\/[^\s,;.)]+)?(?:[\s\u00a0](?:за|в)(?:[\s\u00a0]\d+)?[\s\u00a0][\p{L}³²]+(?:[\s\u00a0]за[\s\u00a0][\p{L}³²]+)?)?)|(?<=\d[\s\u00a0])((?:т|м³|м²|кг|м)(?![\p{L}\d³²]))/gu;
// «от» is glued to its number with U+00A0, so a wrapping price («укладка крошки от 500 ₽/м²») never ends a line in «от».
// A multi-word tail (`.pu.w`) may wrap between words; «за» / «в» stay glued to the next word, so no line ends in a preposition.
// A string without ₽ (tonnage «от 20 т», spec cells that share a table with prices) keeps its look: only «от» is dimmed, no wrapper.
// A price spot with words instead of a number («по запросу», «по заявке», ASK in prices.ts) is grey and regular, never bold: one class `.ask`, «по» glued to the next word.
const ASK_RE = /^(?:цена )?по (?:запросу|заявке|фото|паспорту отхода)$/;
export const priceHtml = (s: string) => ASK_RE.test(s) ? `<span class="ask">${esc(s).replace(/(^| )по /, '$1по\u00a0')}</span>` : s.includes('₽')
  ? '<span class="pv">' + esc(s).replace(PU, (m, pre, ot, cur, unit) => ot ? `${pre}<span class="pu">${ot}</span>\u00a0` : cur && /\s/.test(cur) ? `<span class="pu w">${cur.replace(/(^|\s)(за|в) /g, '$1$2\u00a0')}</span>` : `<span class="pu">${cur ?? unit}</span>`) + '</span>'
  : esc(s).replace(OT, '$1<span class="pu">$2</span>\u00a0');
