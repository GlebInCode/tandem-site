// The services of the lead form select (src/components/LeadForm.astro `services`). The server shows a service in
// Telegram only if it equals one of these (D-190). test/services.test.js fails when the two lists differ.
export const SERVICES = ['Нерудные материалы', 'Асфальтирование', 'Вывоз мусора', 'Вывоз грунта', 'Вывоз снега', 'Утилизация опасных отходов'];
