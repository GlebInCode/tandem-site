// Page data for the large hook-lift container pages /vyvoz-musora/kontejner-20-m3/ and /kontejner-27-m3/ (D-64: two pages,
// one component — components/waste/BigContainerPage.astro). Brief: docs/pages/briefs/kontejner-20-27-m3.md.
// To add 27 м³: fill `container27` below (title, lead, use cases, examples, FAQ answers, photos) and create
// pages/vyvoz-musora/kontejner-27-m3/index.astro with <BigContainerPage id="container27" />. Shared blocks (price, placement,
// documents, steps, most FAQ) are built by the component from prices.ts and wasteDrafts.
// Prices and sizes only from prices.ts (D-46); client-unknown numbers are drafts in waste.ts → wasteDrafts (gaps).
import { P, S, rub } from './prices';
import { wasteDrafts, heavyDensity } from './waste';
import type { InfoTile } from '../components/waste/InfoTiles.astro';
import type { AcceptItem } from '../components/waste/Accepts.astro';
import type { Example } from '../components/waste/Examples.astro';
import type { GapId } from './gaps';

export type BigContainerId = 'container20' | 'container27';
export type BigContainer = {
  other: BigContainerId;                 // the other large size (linked in «для каких работ», FAQ)
  title: string; description: string;   // <title>, meta description (brief §5)
  h1: string; lead: string;
  use: string;                           // hero fact: what the size is for, 2–4 words
  specsSub: string;
  photo: { src: string; alt: string };   // specs block photo (client, processed: 4:3, faces and plates blurred)
  jobs: { title: string; sub: string; items: InfoTile[] };
  heavyBlock: boolean;                   // full «бетон и кирпич» block (20 м³) or only the rule under the specs (27 м³)
  yes: AcceptItem[];
  examples: Example[];
  faqHeavy: { a: string; gap?: GapId; draft?: string };
  faqVolume: string;
  compareTips: string[];
  works: [string, string][];
  serviceDesc: string;                   // Service JSON-LD description
};

const nb = ' ';
const m3 = (n: number) => `${n}${nb}м³`;

// m³ of concrete / brick rubble that fit by weight (draft tonnes ÷ 2…1,6 т/м³), rounded down.
export const heavyM3 = (id: BigContainerId) => {
  const t = wasteDrafts[id].tonnesNum;
  return [Math.floor(t / heavyDensity[1]), Math.floor(t / heavyDensity[0])] as const;
};

const h20 = heavyM3('container20');

export const bigContainers: Partial<Record<BigContainerId, BigContainer>> = {
  container20: {
    other: 'container27',
    title: `Вывоз мусора контейнером ${S.container20} м³ в Москве и МО — от ${rub(P.container20)} ₽ за рейс | ТАНДЕМ`,
    description: `Контейнер ${S.container20} м³ для строительного мусора, бетона и кирпича после демонтажа: подача мультилифтом, вывоз и утилизация на полигоне. Договор, талоны.`,
    h1: `Вывоз мусора контейнером ${m3(S.container20)} в Москве и Московской области`,
    lead: `Заказать контейнер ${S.container20} кубов для строительного мусора: демонтаж, капремонт, стройка. Поставим мультилифтом у объекта, заберём полный и утилизируем мусор на полигоне. Бетон и кирпич — в пределах веса.`,
    use: 'Демонтаж и стройка',
    specsSub: `Открытый контейнер (пухто) ${m3(S.container20)} ставит и забирает КамАЗ-мультилифт. Борта невысокие: удобно грузить вручную и тяжёлый мусор.`,
    photo: { src: '/img/work-bigcont-plot.jpg', alt: 'Рабочий загружает старые брёвна в большой контейнер на дачном участке' },
    jobs: {
      title: 'Для каких работ контейнер 20 м³',
      sub: `${m3(S.container20)} — самый ходовой большой контейнер: вмещает мусор после демонтажа квартиры или дома и выдерживает тяжёлый бой.`,
      items: [
        { t: 'Демонтаж', p: 'Перегородки, стяжка, плитка, старые полы и окна после демонтажа квартиры, офиса или дома.' },
        { t: 'Капремонт и стройка', p: 'Остатки кирпича и блоков, обрезки, упаковка, штукатурка: контейнер стоит на площадке, пока идут работы.' },
        { t: 'Бетон и кирпич', p: `Тяжёлый бой — в пределах веса: примерно ${h20[0]}–${h20[1]}${nb}м³ на контейнер.` },
      ],
    },
    heavyBlock: true,
    yes: [
      { t: 'Строительный мусор: бой кирпича и бетона, штукатурка, плитка, гипсокартон, блоки' },
      { t: 'Мусор после демонтажа: перегородки, стяжка, двери, окна, трубы, линолеум' },
      { t: 'Дерево, доски, старые конструкции, мусор после расчистки участка' },
      { t: 'Старая мебель и крупногабаритный мусор:', gap: 'waste-bulky', draft: 'по согласованию' },
    ],
    examples: [
      { t: 'Демонтаж в квартире 80 м²: перегородки, полы, плитка', rows: [['Мусор', '≈ 15–20 м³'], ['Контейнер', `1 × ${m3(S.container20)}`], ['Погрузка', 'бригада на объекте']], total: `от ${rub(P.container20)} ₽` },
      { t: 'Бой стяжки после демонтажа полов 100 м²', rows: [['Мусор', '≈ 5 м³ бетона'], ['Вес', '≈ 8–10 т'], ['Контейнер', `1 × ${m3(S.container20)}, по весу`]], total: `от ${rub(P.container20)} ₽` },
      { t: 'Разбор старого дачного дома 6 × 6 м', rows: [['Мусор', '≈ 30–40 м³'], ['Контейнер', `2 рейса по ${m3(S.container20)}`], ['Или', `${m3(S.container20)} + ${m3(S.container27)}`]], total: `от ${rub(2 * P.container20)} ₽` },
    ],
    faqHeavy: { a: 'Да, но в пределах веса: кубометр бетона или кирпичного боя весит 1,6–2 т.', gap: 'heavy-waste', draft: `В контейнер ${m3(S.container20)} входит примерно ${h20[0]}–${h20[1]}${nb}м³ боя по цене рейса. Полный кузов боя — дешевле самосвалом.` },
    faqVolume: `Демонтаж перегородок и полов в квартире 80 м² даёт около 15–20 м³ мусора — это один контейнер ${m3(S.container20)}. Разбор старого дачного дома 6 × 6 м — около 30–40 м³, два рейса. Расчистка участка 10 соток (сарай, ветки, забор) — около 20–25 м³: удобнее контейнер ${m3(S.container27)}. Точнее скажем по фото.`,
    compareTips: [
      `Мусор лёгкий и объёмный — дерево, мебель, кровля — за один рейс больше войдёт в контейнер ${m3(S.container27)}.`,
      `Мусора меньше 8–10 м³ или узкий двор — хватит бункера ${m3(S.container8)}.`,
    ],
    works: [
      ['work-grab-yard.jpg', 'Погрузка строительного мусора манипулятором во дворе жилого дома'],
      ['work-skip-bricks.jpg', 'Битый кирпич и мусор в мешках во дворе'],
      ['work-night-loading.jpg', 'Погрузка мусора ночью на улице в центре Москвы'],
    ],
    serviceDesc: `Контейнер ${S.container20} м³ для строительного мусора, бетона и кирпича после демонтажа: подача мультилифтом, вывоз и утилизация на полигоне.`,
  },
};

export const bigContainer = (id: BigContainerId) => {
  const c = bigContainers[id];
  if (!c) throw new Error(`No page data for ${id} — add it to src/data/bigContainers.ts`);
  return c;
};
