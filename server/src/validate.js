// Field validation for POST /api/lead (brief 4.3, checks 3 and 4).

export const MAX_BODY = 10 * 1024;
const LIMIT = { name: 80, comment: 1000, text: 3000, short: 200, page: 300, id: 100 };
const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content'];

/** Russian number, 10 digits after +7 / 8. Returns "+7XXXXXXXXXX" or null. */
export function normalizePhone(raw) {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  let d = String(raw).replace(/\D/g, '');
  if (d.length === 11 && (d[0] === '7' || d[0] === '8')) d = d.slice(1);
  if (d.length !== 10) return null;
  if (!/^[3489]/.test(d)) return null; // Russian area / mobile / 8-800 codes
  if (new Set(d).size < 3) return null; // 0000000000, 9999999999, 9898989898 ...
  if ('12345678901234567890'.includes(d) || '09876543210987654321'.includes(d)) return null;
  return `+7${d}`;
}

/** One-line string, control chars removed, trimmed. */
function line(v) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim() : '';
}
/** Multi-line string, control chars (except newline) removed. */
function multi(v) {
  return typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '').replace(/\r\n?/g, '\n').trim() : '';
}

const LINK = /https?:|www\.|\.ru\//i;

/**
 * Validates the parsed body for checks 3 and 4. Returns { error: field } or { value: record }.
 * `suspect` is true when a free-text field holds a link (check 7, applied later by the caller).
 */
export function validateLead(body) {
  const form = body.form;
  if (form !== 'lead' && form !== 'order' && form !== 'review') return { error: 'form' };

  // 3. consent
  if (body.consent !== true) return { error: 'consent' };

  // 4. field formats
  const isReview = form === 'review';
  const phoneGiven = body.phone !== undefined && body.phone !== null && body.phone !== '';
  let phone = null;
  if (phoneGiven || !isReview) {
    phone = normalizePhone(body.phone);
    if (!phone) return { error: 'phone' };
  }
  if (body.name !== undefined && body.name !== null && typeof body.name !== 'string') return { error: 'name' };
  const name = line(body.name);
  if (name.length > LIMIT.name) return { error: 'name' };

  const comment = multi(body.comment);
  if (comment.length > LIMIT.comment) return { error: 'comment' };

  const service = line(body.service).slice(0, LIMIT.short);
  const position = line(body.position).slice(0, LIMIT.short);

  const consentVersion = line(body.consentVersion).slice(0, 40);
  if (!consentVersion) return { error: 'consentVersion' };

  const record = {
    form, phone, name, service, position, comment,
    rating: null, place: '', reviewText: '', publishConsent: null,
    page: line(body.page).slice(0, LIMIT.page),
    utm: {},
    yclid: line(body.yclid).slice(0, LIMIT.id),
    ymClientId: line(body.ymClientId).slice(0, 40),
    consentVersion,
  };
  const utm = body.utm && typeof body.utm === 'object' ? body.utm : {};
  for (const k of UTM_KEYS) record.utm[k] = line(utm[k] ?? utm[`utm_${k}`]).slice(0, LIMIT.short);

  if (isReview) {
    const rating = body.rating;
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) return { error: 'rating' };
    const text = multi(body.text);
    if (!text || text.length > LIMIT.text) return { error: 'text' };
    const place = line(body.place);
    if (place.length > LIMIT.short) return { error: 'place' };
    Object.assign(record, {
      rating, reviewText: text, place,
      publishConsent: body.publishConsent === true, // stored as given; publication stays manual
    });
  }

  const suspect = [record.comment, record.reviewText, record.position, record.place].some((s) => LINK.test(s));
  return { value: record, suspect };
}
