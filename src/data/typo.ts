// Typographer for built HTML (src/middleware.ts runs it on every page). Pure function, no imports, so scripts/check-build.mjs can unit-test it.
// Glues what must not break a line: a short word to the next word, a number to its unit, a dash to the word before it (U+00A0).
// Text between tags only: never inside <script>, <style>, <textarea>, <pre>, <code>, <title>, comments or tag attributes.

const NB = ' ';
export const SHORT_WORDS = 'в во к ко с со у о об обо и а я на по от до за из при для без под над про не ни но да как'.split(' ');
export const UNITS = ['мин', 'мм', 'см', 'км', 'кг', 'т', 'м³', 'м²', 'м', 'л', '₽', '%', 'ч', 'шт'];

const WORD = new RegExp(`(?<=^|[\\s(«„"\\u2014${NB}])(${SHORT_WORDS.join('|')}) (?=\\S)`, 'giu');
const UNIT = new RegExp(`(\\d) (?=(?:${UNITS.join('|')})(?=$|[\\s.,;:!?)/»"\\u2014${NB}]))`, 'gu');
const DASH = / (?=—)/g;
// a short word that ends a text node before an inline tag («с <a>обработкой…»): the glue goes on that last space
const TAIL = new RegExp(`(?<=^|[\\s(«„"\\u2014${NB}])(${SHORT_WORDS.join('|')}) $`, 'iu');
const INLINE = /^<(?:a|b|i|em|strong|span|small|mark|abbr|sup|sub)\b/i;

export const typoText = (text: string): string =>
  text.replace(WORD, `$1${NB}`).replace(UNIT, `$1${NB}`).replace(DASH, NB);

// comments | raw-text elements | any tag (quotes inside attributes may hold «>»)
const SKIP = /<!--[\s\S]*?-->|<(script|style|textarea|pre|code|title)\b[\s\S]*?<\/\1\s*>|<\/?[a-zA-Z][^>"']*(?:(?:"[^"]*"|'[^']*')[^>"']*)*>/giu;

export const typoHtml = (html: string): string => {
  let out = '', last = 0;
  for (const m of html.matchAll(SKIP)) {
    const text = typoText(html.slice(last, m.index));
    out += (INLINE.test(m[0]) ? text.replace(TAIL, `$1${NB}`) : text) + m[0];
    last = m.index + m[0].length;
  }
  return out + typoText(html.slice(last));
};
