// Variable parts of the privacy policy page (docs/site/legal/privacy-policy.md → src/pages/privacy/index.astro).
// Values in ⟦…⟧ are launch blockers: not verified from an official source yet. `npm run test:prod` lists every one left in dist.
export const fio = 'Мхоян Аветик Генрикович';

// TODO(launch): the date the policy goes live (set it in one place; the policy says «Редакция от …»). Policy v1.2.
export const policyDate = '⟦дата публикации⟧';

// TODO(lr-rkn): registry number of the Roskomnadzor operator notice. Empty → the row is left out of the table (policy §1.4).
export const rknNumber = '';

// Processors (policy §5.2). Names checked on the providers' own sites 2026-12-19; addresses are not (EGRUL), mail provider not chosen for the legal entity yet.
export const processors = [
  { who: 'ООО «ТАЙМВЭБ.КЛАУД»', address: '⟦адрес из ЕГРЮЛ⟧', what: 'размещение Сайта и базы заявок на серверах в Российской Федерации', data: 'все данные из разделов 3.1–3.4' },
  { who: 'ООО «ЯНДЕКС», ОГРН 1027700229193', address: '119021, г. Москва, ул. Льва Толстого, д. 16', what: 'сервис «Яндекс Метрика» (анализ посещаемости)', data: 'данные из раздела 3.3' },
  { who: 'ООО «ЯНДЕКС.ОБЛАКО», ОГРН 1187746678580, ИНН 7704458262', address: '⟦адрес из ЕГРЮЛ⟧', what: 'сервис защиты форм от спама (SmartCaptcha)', data: 'данные из раздела 3.4' },
  { who: '⟦юридическое лицо почтового сервиса mail.ru⟧', address: '⟦адрес из ЕГРЮЛ⟧', what: 'доставка уведомлений о заявках сотрудникам Оператора', data: 'данные из раздела 3.1' },
];

// TODO(lr-callback): the call-back time the client promises. Not confirmed → no number on /spasibo/. Confirmed → e.g. «Перезвоним в течение 15 минут».
export const callbackText = 'Скоро перезвоним';
