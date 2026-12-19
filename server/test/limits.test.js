import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The site's maxlength values (src/data/site.ts fieldMax) must equal the server limits (src/validate.js LIMIT):
// a longer site limit would fail the send with a generic error, a shorter one would cut text the server accepts.
test('fieldMax in src/data/site.ts equals LIMIT in server/src/validate.js', () => {
  const site = readFileSync(new URL('../../src/data/site.ts', import.meta.url), 'utf8');
  const server = readFileSync(new URL('../src/validate.js', import.meta.url), 'utf8');
  const obj = (src, re) => Object.fromEntries([...re.exec(src)[1].matchAll(/(\w+): (\d[\d_]*)/g)].map(([, k, v]) => [k, Number(v.replace(/_/g, ''))]));
  const fm = obj(site, /export const fieldMax = \{([^}]+)\}/);
  const lim = obj(server, /const LIMIT = \{([^}]+)\}/);
  assert.deepEqual(fm, { name: lim.name, comment: lim.comment, place: lim.short, text: lim.text });
});
