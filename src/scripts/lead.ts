// Live forms (brief launch-readiness §5): one submit flow for LeadForm, OrderDialog and Reviews.
// Active only when PUBLIC_API is set at build time (build:prod sets /api); the preview build keeps the trial message and never sends.
import { track, clientId, metrikaLoaded } from './goals';

export const API: string = (import.meta.env.PUBLIC_API as string | undefined) || '';
export const live = !!API;
const SITEKEY: string = (import.meta.env.PUBLIC_CAPTCHA_SITEKEY as string | undefined) || '';
const TIMEOUT = 15_000;

// --- campaign context: UTM + yclid from the landing URL, kept for the visit -------------------------------------------------------------
const CTX = 'lead-ctx';
const UTM = ['source', 'medium', 'campaign', 'term', 'content'] as const;
type Ctx = { utm: Record<string, string>; yclid: string };
function context(): Ctx {
  let saved: Ctx = { utm: {}, yclid: '' };
  try { saved = JSON.parse(sessionStorage.getItem(CTX) || '') || saved; } catch { /* nothing saved yet */ }
  const q = new URLSearchParams(location.search);
  const found = UTM.filter(k => q.get(`utm_${k}`));
  if (found.length || q.get('yclid')) {
    // a new campaign link replaces the old context; a bare yclid keeps the UTM
    if (found.length) saved.utm = Object.fromEntries(found.map(k => [k, q.get(`utm_${k}`)!.slice(0, 200)]));
    if (q.get('yclid')) saved.yclid = q.get('yclid')!.slice(0, 100);
    try { sessionStorage.setItem(CTX, JSON.stringify(saved)); } catch { /* private mode */ }
  }
  return saved;
}
if (live) context(); // capture on the landing page even if the form is used on another page

// --- fill time (`t`): ms since the form was shown ---------------------------------------------------------------------------------------
const shownAt = new WeakMap<HTMLFormElement, number>();
const pageStart = Date.now();
/** Dialogs call it when they open. A form on the page counts from the page load. */
export const shown = (f: HTMLFormElement) => shownAt.set(f, Date.now());

// --- SmartCaptcha, invisible. Docs: https://yandex.cloud/en/docs/smartcaptcha/operations/advanced-method and /concepts/widget-methods
// script https://smartcaptcha.cloud.yandex.ru/captcha.js?render=onload&onload=<global fn>; window.smartCaptcha.render(container, {sitekey, invisible: true, callback}),
// execute(widgetId) on submit, token comes to callback(token); reset(widgetId) for the next use; the shield badge stays (no hideShield).
let scriptReady: Promise<boolean> | null = null;
let widget: unknown = null;
let challenge = false;
let pending: ((token: string | null) => void) | null = null;
const settle = (t: string | null) => { const p = pending; pending = null; p?.(t); };

function loadCaptcha(): Promise<boolean> {
  if (!SITEKEY) return Promise.resolve(false);
  scriptReady ??= new Promise((resolve) => {
    (window as any).tandemCaptchaReady = () => {
      const sc = (window as any).smartCaptcha;
      if (!sc) return resolve(false);
      const box = document.createElement('div');
      box.id = 'smartcaptcha-box';
      document.body.appendChild(box);
      widget = sc.render(box, { sitekey: SITEKEY, invisible: true, hl: 'ru', callback: (t: string) => settle(typeof t === 'string' ? t : '') });
      try {
        sc.subscribe(widget, 'challenge-visible', () => { challenge = true; });
        // closed: the token callback follows a solved challenge within moments; if none came, the visitor gave up (the caller treats null as a cancel)
        sc.subscribe(widget, 'challenge-hidden', () => { challenge = false; setTimeout(() => settle(null), 1500); }); // generous: a late token after a solved challenge must not read as a cancel
        sc.subscribe(widget, 'network-error', () => settle(''));
        sc.subscribe(widget, 'javascript-error', () => settle(''));
      } catch { /* older script without subscribe: the callback and the timeout still work */ }
      resolve(true);
    };
    const s = document.createElement('script');
    s.src = 'https://smartcaptcha.cloud.yandex.ru/captcha.js?render=onload&onload=tandemCaptchaReady';
    s.async = true;
    s.onerror = () => resolve(false);
    document.head.appendChild(s);
    setTimeout(() => resolve(false), 8000);
  });
  return scriptReady;
}
// the script loads on the first focus in any live form, not on page load
if (live && SITEKEY) document.addEventListener('focusin', (e) => { if ((e.target as HTMLElement).closest?.('form[data-lead]')) void loadCaptcha(); }, { once: false });

/** '' = no token (script blocked, error, no key: the server marks the lead `captcha_missing`), null = visitor closed the challenge, else the token. */
async function captchaToken(): Promise<string | null> {
  if (!SITEKEY || !(await loadCaptcha())) return '';
  const sc = (window as any).smartCaptcha;
  return new Promise<string | null>((resolve) => {
    const timer = setTimeout(() => { if (!challenge) settle(''); }, 10_000); // a visible challenge may take as long as the visitor needs
    pending = (t) => { clearTimeout(timer); resolve(t); };
    try {
      sc.reset(widget);
      sc.execute(widget);
    } catch { settle(''); }
  });
}

// --- the submit flow --------------------------------------------------------------------------------------------------------------------
type Kind = 'lead' | 'order' | 'review';
const GOAL: Record<Kind, string> = { lead: 'lead', order: 'lead', review: 'review_sent' };

function say(msg: HTMLElement, text: string, phone?: { tel: string; href: string }) {
  msg.replaceChildren(text);
  msg.classList.toggle('bad', !!text);
  if (phone) {
    const a = document.createElement('a');
    a.className = 'ln';
    a.href = phone.href;
    a.textContent = phone.tel;
    a.style.whiteSpace = 'nowrap'; // the number never breaks across lines on phones
    msg.append(' ', a);
  }
}

function payload(f: HTMLFormElement, kind: Kind) {
  const fd = new FormData(f);
  const get = (k: string) => String(fd.get(k) ?? '').trim();
  const body: Record<string, unknown> = {
    form: kind,
    phone: get('phone'),
    consent: (f.querySelector<HTMLInputElement>('input[data-consent]'))?.checked === true,
    consentVersion: f.dataset.cv || '',
  };
  for (const k of ['name', 'service', 'position', 'comment', 'place']) if (get(k)) body[k] = get(k);
  if (kind === 'review') {
    body.rating = Number(get('rating'));
    body.text = get('text');
    body.publishConsent = f.querySelector<HTMLInputElement>('input[name=publish]')?.checked === true;
    if (!body.phone) delete body.phone;
  }
  return body;
}

const digits = (s: string) => s.replace(/\D/g, '').length;

/** Connects a form to the lead server. `before` runs on a submit that is going out (e.g. reportValidity). `onSent` replaces the redirect to /spasibo/ (reviews show a confirmation in the dialog). */
export function wire(f: HTMLFormElement, kind: Kind, msg: HTMLElement, before?: () => boolean, onSent?: () => void) {
  const btn = f.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const label = btn.textContent;
  const phone = { tel: f.dataset.tel || '', href: f.dataset.telHref || '' };
  let busy = false;
  const idle = () => { busy = false; btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = label; };
  addEventListener('pageshow', (e) => { if ((e as PageTransitionEvent).persisted) idle(); }); // back from /spasibo/

  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    if (before && !before()) return;
    const body = payload(f, kind);
    say(msg, '');
    if ((kind !== 'review' || body.phone) && digits(String(body.phone)) < 10) { say(msg, 'Проверьте номер телефона'); f.querySelector<HTMLInputElement>('input[name=phone]')?.focus(); return; }
    busy = true;
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true');
    btn.textContent = 'Отправляем…';
    try {
      const token = await captchaToken();
      if (token === null) return idle(); // challenge closed: back to the form, nothing sent
      const ctx = context();
      const ac = new AbortController();
      const timer = setTimeout(() => ac.abort(), TIMEOUT);
      const ym = metrikaLoaded() ? await clientId() : '';
      const res = await fetch(`${API}/lead`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...body, page: location.pathname, utm: ctx.utm,
          ...(ctx.yclid ? { yclid: ctx.yclid } : {}), ...(ym ? { ymClientId: ym } : {}),
          ...(token ? { captchaToken: token } : {}),
          hp: String(new FormData(f).get('website') ?? ''),
          t: Date.now() - (shownAt.get(f) ?? pageStart),
        }),
        signal: ac.signal,
      }).finally(() => clearTimeout(timer));
      let data: { ok?: boolean; error?: string } = {};
      try { data = await res.json(); } catch { /* not JSON */ }
      if (res.status === 400 && (data.error === 'phone')) { idle(); say(msg, 'Проверьте номер телефона'); return; }
      if (!res.ok || !data.ok) throw new Error('rejected');
      if (onSent) { idle(); track(GOAL[kind], { form: kind, service: String(body.service ?? ''), page: location.pathname }); onSent(); return; }
      f.closest('dialog')?.close();
      const goto = () => location.assign((import.meta.env.BASE_URL as string).replace(/\/$/, '') + '/spasibo/');
      track(GOAL[kind], { form: kind, service: String(body.service ?? ''), page: location.pathname }, goto);
    } catch {
      idle();
      say(msg, 'Не получилось отправить. Позвоните:', phone); // the form data stays as it was
    }
  });
}
