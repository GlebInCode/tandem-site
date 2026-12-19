// Production build (npm run build:prod): the internal gap list /probely/ must not ship. Unlike prune-client.mjs this keeps every other page.
import { rmSync, existsSync } from 'node:fs';

const dist = new URL('../dist/', import.meta.url).pathname;
for (const internal of ['probely']) {
  if (existsSync(dist + internal)) { rmSync(dist + internal, { recursive: true }); console.log('prod build: removed', internal); }
}
