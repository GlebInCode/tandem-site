import { SERVICES } from './services.js';

// Message texts and senders. D-187: Telegram text has NO personal data (no name, phone, comment, address).

const TZ = 'Europe/Moscow';
const HM = new Intl.DateTimeFormat('ru-RU', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
const DMY_HM = new Intl.DateTimeFormat('ru-RU', {
  timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
});

export const CAP_TEXT = 'Подозрительно много заявок, проверьте почту';

/** "+79854474100" -> "+7 985 447-41-00" */
export function formatPhone(p) {
  const m = /^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/.exec(p || '');
  return m ? `+7 ${m[1]} ${m[2]}-${m[3]}-${m[4]}` : p || '';
}

// A service name is shown in Telegram only if it is exactly one of our own services (D-190): nothing typed by a visitor can leak.
function safeService(s) {
  return SERVICES.includes(s) ? s : '';
}

export function telegramText(lead) {
  const parts = [`Новая заявка №${lead.id}`];
  const service = safeService(lead.service);
  if (service) parts.push(service);
  parts.push(HM.format(lead.created_at));
  if (lead.form === 'review') parts.push('отзыв');
  return parts.join(' · ');
}

const MARK_LABEL = {
  suspect: 'подозрительно: ссылка в тексте',
  captcha_unchecked: 'без проверки капчей',
  captcha_missing: 'без токена капчи (скрипт не загрузился или заблокирован)',
};

function marksList(lead) {
  return String(lead.marks || '').split(',').filter(Boolean).map((m) =>
    m === 'repeat' ? `повтор заявки №${lead.repeat_of}` : MARK_LABEL[m] || m);
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function leadEmail(lead) {
  const isReview = lead.form === 'review';
  const marks = marksList(lead);
  const repeat = lead.marks.split(',').includes('repeat');
  const phoneShort = lead.phone ? `${lead.phone.slice(0, 2)} ${lead.phone.slice(2, 5)} …` : '';

  let subject;
  if (isReview) {
    subject = `Отзыв №${lead.id} — оценка ${lead.rating}`;
  } else {
    subject = [`Заявка №${lead.id}`, repeat ? `повтор заявки №${lead.repeat_of}` : '', lead.service, phoneShort]
      .filter(Boolean).join(' — ');
  }

  const rows = [
    ['Форма', { lead: 'заявка', order: 'заказ', review: 'отзыв' }[lead.form]],
    ['Телефон', formatPhone(lead.phone)],
    ['Имя', lead.name],
    ['Услуга', lead.service],
    ['Позиция', lead.position],
    ['Комментарий', lead.comment],
    ...(isReview ? [
      ['Оценка', lead.rating],
      ['Место работ', lead.place],
      ['Текст отзыва', lead.review_text],
      ['Согласие на публикацию', lead.publish_consent ? 'да' : 'нет'],
    ] : []),
    ['Страница', lead.page],
    ['UTM source', lead.utm_source], ['UTM medium', lead.utm_medium], ['UTM campaign', lead.utm_campaign],
    ['UTM term', lead.utm_term], ['UTM content', lead.utm_content],
    ['yclid', lead.yclid], ['Metrika clientID', lead.ym_client_id],
    ['Версия согласия', lead.consent_version],
    ['Время (Москва)', DMY_HM.format(lead.created_at)],
  ].filter(([, v]) => v !== null && v !== undefined && v !== '');

  const head = marks.length ? `Отметки: ${marks.join('; ')}\n\n` : '';
  const text = head + rows.map(([k, v]) => `${k}: ${v}`).join('\n');
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px">`
    + (marks.length ? `<p style="color:#b45309"><b>Отметки:</b> ${marks.map(esc).join('; ')}</p>` : '')
    + `<table cellpadding="4" style="border-collapse:collapse">`
    + rows.map(([k, v]) => `<tr><td style="color:#666;vertical-align:top">${esc(k)}</td><td style="white-space:pre-wrap">${esc(v)}</td></tr>`).join('')
    + `</table></div>`;
  return { subject, text, html };
}

/** Sends one Telegram message. Throws on failure (message never holds the token). */
export async function sendTelegram({ tg, fetch }, text) {
  const res = await fetch(`https://api.telegram.org/bot${tg.token}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: tg.chatId, text, disable_web_page_preview: true }),
    signal: AbortSignal.timeout(10_000),
  });
  let data = null;
  try { data = await res.json(); } catch { /* not JSON */ }
  if (!res.ok || !data?.ok) throw new Error(`telegram HTTP ${res.status}${data?.description ? `: ${data.description}` : ''}`);
}

export async function sendEmail({ smtp, mailer }, { subject, text, html }) {
  await mailer.sendMail({ from: smtp.user || smtp.to, to: smtp.to, subject, text, html });
}
