// Data for the contaminated-soil page /vyvoz-grunta/zagryaznennyj/ (brief docs/pages/briefs/grunt-zagryaznennyj.md, D-122)
// and the «грунт с мусором» block on /vyvoz-grunta/ (brief grunt-s-musorom.md).
// ФККО codes and names checked on rpn.gov.ru/fkko 2026-12-08 (research/soil-2026-12/grunt-zagr-musor/fkko-soil-codes.md);
// passport rule = 89-ФЗ ст. 14 п. 2–3 (checked 2026-12-08). Client facts: licence classes 3 and 4, class by biotesting,
// price by class, classes 1–2 not taken (client-facts 2026-12-06). Client 2026-12-09 (5.1): price by the waste passport,
// analysis by a laboratory (not us), all kinds of contamination taken.
export const ZG = '/vyvoz-grunta/zagryaznennyj/';
export const SM = '/vyvoz-grunta/#s-musorom';

export type FkkoRow = { code: string; name: string; cls: 3 | 4 | 5; note: string };
export const fkkoSoil: FkkoRow[] = [
  { code: '8 11 100 01 49 5', name: 'Грунт, образовавшийся при проведении землеройных работ, не загрязненный опасными веществами', cls: 5, note: 'чистый грунт' },
  { code: '8 11 111 11 49 4', name: 'Отходы грунта при проведении открытых земляных работ малоопасные', cls: 4, note: 'грунт, не прошедший 5 класс' },
  { code: '8 11 115 31 40 4', name: 'Грунт насыпной, загрязненный отходами строительных материалов', cls: 4, note: 'грунт с мусором' },
  { code: '9 31 100 03 39 4', name: 'Грунт, загрязненный нефтью или нефтепродуктами (содержание нефти или нефтепродуктов менее 15%)', cls: 4, note: 'нефтепродукты менее 15 %' },
  { code: '9 31 100 01 39 3', name: 'Грунт, загрязненный нефтью или нефтепродуктами (содержание нефти или нефтепродуктов 15% и более)', cls: 3, note: 'нефтепродукты 15 % и больше' },
];

export const clsName: Record<number, string> = { 3: 'умеренно опасный', 4: 'малоопасный', 5: 'практически неопасный' };

// «Какой грунт принимаем»: cards follow the ФККО rows above (class = by the catalogue or by analysis).
export const zgKinds: { k: string; t: string; p: string }[] = [
  { k: '4 класс', t: 'Грунт с нефтепродуктами', p: 'Бензин, дизель, масло, мазут — меньше 15 % в грунте. Типично для АЗС, автосервисов, гаражей и стоянок.' },
  { k: '3 класс', t: 'Сильно загрязнённый нефтью', p: 'Нефтепродуктов 15 % и больше: разливы, старые резервуары, нефтебазы. Наша лицензия покрывает и 3 класс.' },
  { k: '4 класс', t: 'Насыпной грунт с мусором', p: 'Грунт с бетоном, кирпичом и асфальтом со строек и сноса. По ФККО это отдельный вид отхода 4 класса.' },
  { k: '3–4 класс', t: 'Химия и тяжёлые металлы', p: 'Грунт с промплощадок, из-под складов и цехов. Берём всё: нефтепродукты, мазут, тяжёлые металлы, химия, мокрый грунт.' },
];

// Typical sources (general practice, brief §7 block 8).
export const zgSources = [
  'АЗС и нефтебазы', 'Автосервисы, гаражи, стоянки', 'Промплощадки и склады', 'Снос промышленных зданий',
  'Стройки на насыпных грунтах', 'Аварийные разливы топлива',
];
