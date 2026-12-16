// Data for the mix pages ЩПС /nerudnye-materialy/shchps/ and ПГС /nerudnye-materialy/pgs/ (brief docs/pages/briefs/shchps-pgs.md, D-159).
// Prices only from prices.ts (D-46): catalog groups shchps (sps_gv45, sps_gv6, sps_lm, sps_gr) and pgs (pgs30, pgs50).
// Densities, classes, GOST and truck load are typical values, not client data (passport not published, D-135): gaps mix-density,
// shchps-class, pgs-share, mix-docs. When the client confirms a number, move it to docs/project/prices.md → prices.ts and delete it here.
import { catalog, N } from './prices';
import { rocks, LM, GV, GR } from './shcheben';

export const SP = '/nerudnye-materialy/shchps/';
export const PG = '/nerudnye-materialy/pgs/';

const rows = (id: string) => catalog.find(g => g.id === id)!.rows.map(r => ({ id: r.id, kind: r.kind ?? '', note: r.note, p: r.price! }));

// Bulk density drafts (т/м³, loose), gap mix-density.
export const spDensity = 1.6;
export const spDRange = '1,5–1,7';
export const pgDensity = 1.65;
export const pgDRange = '1,6–1,7';
// Truck load: same 20 м³ truck as crushed stone (client 2026-12-09) until the client confirms for mixes (gap mix-density).
export const mixLoadT = N.truck20Shcheben;
// Settlement reserve after rolling (market, typical): layer volume × k = loose volume to bring.
export const spK = 1.25;

export type MixKind = { id: string; name: string; label: string; classes?: string; p: number; rock?: 'gravel' | 'limestone' | 'granite' };
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const rockOf = (kind: string): MixKind['rock'] => kind.includes('гравии') ? 'gravel' : kind.includes('известняке') ? 'limestone' : 'granite';
export const spKinds: MixKind[] = rows('shchps').map(r => ({
  id: r.id, name: `ЩПС ${r.kind}${r.note ? ` ${r.note}` : ''}`, label: `${cap(r.kind)}${r.note ? `, ${r.note}` : ''}`, classes: r.note, p: r.p, rock: rockOf(r.kind),
}));
export const pgKinds: MixKind[] = rows('pgs').map(r => ({
  id: r.id, name: `ПГС ${r.kind}`, label: `${cap(r.kind)} ПГС`, classes: r.note, p: r.p,
}));

// Three bases of ЩПС (block «На какой основе»): rocks from shcheben.ts for strength and frost; price rows by kind id.
export const spBases = [
  { key: 'gravel', title: 'На гравии', ids: ['sps_gv45', 'sps_gv6'], rock: rocks.find(r => r.id === 'shchebenGravel')!, href: GV, link: 'гравийный щебень',
    use: 'Универсальная: проезды, стоянки, основание площадок. Классы С4, С5 и С6.' },
  { key: 'limestone', title: 'На известняке', ids: ['sps_lm'], rock: rocks.find(r => r.id === 'shchebenLimestone')!, href: LM, link: 'известняковый щебень',
    use: 'Дорога к дому и площадка для легковых машин, где нагрузка небольшая.' },
  { key: 'granite', title: 'На граните', ids: ['sps_gr'], rock: rocks.find(r => r.id === 'shchebenGranite')!, href: GR, link: 'гранитный щебень',
    use: 'Грузовые проезды и промплощадки. Самая прочная основа.' },
] as const;

// Classes of ЩПС: largest grain and use. Typical market usage, gap shchps-class (С7 without a fraction).
export const spClasses: [string, string, string][] = [
  ['С4', 'обычно 0–80 мм', 'нижний слой основания дорог и площадок'],
  ['С5', 'обычно 0–40 мм', 'основание и верхний слой проездов'],
  ['С6', 'обычно 0–20 мм', 'подсыпка, выравнивание, под плитку'],
  ['С7', 'мелкая смесь', 'под плитку, тротуары'],
];

// Standards: typical, gap mix-docs (new ГОСТ Р 70458-2022 for ЩПС not confirmed).
export const spGost = 'ГОСТ 25607-2009';
export const pgGost = 'ГОСТ 23735-2014';

// Shared block «ЩПС или ПГС» (brief §7c): ПГС | ЩПС. Prices come from the catalog on the page.
export const mixCompareRows: [string, string, string][] = [
  ['Что это', 'Природная смесь из карьера', 'Готовая смесь щебня и песка по ГОСТ'],
  ['Зерно', 'Гравий окатанный, гладкий', 'Щебень колотый, с острыми гранями: зёрна сцепляются'],
  ['Нагрузка', 'Пешеходы, лёгкая', 'Машины, грузовики'],
  ['Для чего', 'Засыпка, выравнивание, подушки', 'Основание дорог, площадок, стоянок'],
];
