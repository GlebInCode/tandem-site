// Data for the screenings (отсев) page /nerudnye-materialy/otsev/ (brief docs/pages/briefs/otsev.md, D-158). Prices only from prices.ts (D-46):
// catalog group otsev, rows ots_gray / ots_pink / ots_gravel. Density and specs are typical values, not client data: market range 1,25–1,5 т/м³,
// draft until the client answers gap ots-density; passport not published (D-135). When confirmed, move the number to docs/project/prices.md → prices.ts.
import { catalog, N } from './prices';
import { priceOf } from './shcheben';

export const OT = '/nerudnye-materialy/otsev/';

// Bulk density draft (т/м³), loose, natural moisture (gap ots-density).
export const otDensity = 1.45;
export const otDRange = '1,4–1,5';

export type OtKind = { id: 'ots_gray' | 'ots_pink' | 'ots_gravel'; name: string; short: string; tag?: string; anchor: 'granitnyj' | 'gravijnyj'; p: number };
const kinds: Omit<OtKind, 'p'>[] = [
  { id: 'ots_gray', name: 'Отсев гранитный серый', short: 'Гранитный серый', tag: 'серый · 0–5 мм', anchor: 'granitnyj' },
  { id: 'ots_pink', name: 'Отсев гранитный розовый', short: 'Гранитный розовый', tag: 'розовый · 0–5 мм', anchor: 'granitnyj' },
  { id: 'ots_gravel', name: 'Отсев гравийный', short: 'Гравийный', anchor: 'gravijnyj' },
];
export const otKinds: OtKind[] = kinds.map(k => ({ ...k, p: priceOf(k.id) }));
export const otGroup = catalog.find(g => g.id === 'otsev')!;

// Truck load: same 20 м³ truck as crushed stone (client 2026-12-09, N.truck20Shcheben) until the client confirms for screenings (gap ots-density).
export const otLoadT = N.truck20Shcheben;

// Typical values for screenings from crushed granite (ГОСТ 31424-2010).
export const otSpecs: [string, string][] = [
  ['Стандарт', 'ГОСТ 31424-2010 (материалы из отсевов дробления)'],
  ['Фракция', '0–5 мм'],
  ['Исходная порода', 'гранит (серый, розовый) или гравий'],
  ['Класс радиоактивности гранитного', 'I'],
];
