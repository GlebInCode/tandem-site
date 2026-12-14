// Technical salt page (brief docs/pages/briefs/tehnicheskaya-sol.md). Prices come from prices.ts (salt_plain, salt_anti, ps80…ps50).
// Everything below is typical market values, NOT client data (no passport, no weight of a big-bag: D-107).
import { catalog } from './prices';

export const SOL = '/nerudnye-materialy/tehnicheskaya-sol/';
export const solPrice = (id: 'salt_plain' | 'salt_anti') => catalog.find(g => g.id === 'sol')!.rows.find(r => r.id === id)!.price!;

export const solTemp = '−15 °C';              // works down to about this temperature (market)
export const solDose = { low: 50, mid: 100, high: 150 } as const; // g per m² per one spreading (market 50–150)
export const solAreas: [number, string][] = [[500, 'небольшой двор'], [1000, 'двор или парковка'], [5000, 'склад или большая площадка']];
export const solKg = (m2: number, g: number = solDose.mid) => Math.round(m2 * g / 1000);
