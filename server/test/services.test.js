import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SERVICES } from '../src/services.js';

// D-190: the server's list of services must be the select of the site's lead form.
test('SERVICES equals the services of src/components/LeadForm.astro', () => {
  const src = readFileSync(new URL('../../src/components/LeadForm.astro', import.meta.url), 'utf8');
  const m = /export const services = \[([^\]]+)\] as const;/.exec(src);
  assert.ok(m, 'services list not found in LeadForm.astro');
  const site = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  assert.deepEqual(SERVICES, site);
});
