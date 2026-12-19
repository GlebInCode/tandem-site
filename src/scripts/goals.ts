// Yandex Metrika goals (brief launch-readiness §5). They fire only when the counter is loaded, i.e. after «Принять» (consent.ts defines window.ym);
// without consent or without a counter id every call is a no-op and nothing throws. Goals are created in the counter by its owner (lr-metrika).
type Params = Record<string, unknown>;

const counterId = () => Number(document.getElementById('cookie-banner')?.dataset.ym) || 0;
export const metrikaLoaded = () => !!counterId() && typeof (window as any).ym === 'function';

/** reachGoal; `done` runs after Metrika took the hit (or after 500 ms, or at once when there is no Metrika): safe to navigate in it. */
export function track(goal: string, params?: Params, done?: () => void) {
  let finished = false;
  const finish = () => { if (!finished) { finished = true; done?.(); } };
  if (!metrikaLoaded()) return finish();
  try {
    (window as any).ym(counterId(), 'reachGoal', goal, params ?? {}, finish);
    setTimeout(finish, 500);
  } catch { finish(); }
}

/** Metrika client id for the lead (to join the lead with the visit later); '' when Metrika is not loaded or slow. */
export function clientId(): Promise<string> {
  if (!metrikaLoaded()) return Promise.resolve('');
  return new Promise((resolve) => {
    const t = setTimeout(() => resolve(''), 400);
    try { (window as any).ym(counterId(), 'getClientID', (id: unknown) => { clearTimeout(t); resolve(typeof id === 'string' ? id : ''); }); } catch { clearTimeout(t); resolve(''); }
  });
}

const MESSENGER = /^https?:\/\/(t\.me|max\.ru|wa\.me)\//;
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href]');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  if (href.startsWith('tel:')) track('phone_click', { page: location.pathname });
  else if (href.startsWith('mailto:')) track('email_click', { page: location.pathname });
  else if (MESSENGER.test(href)) track('messenger_click', { page: location.pathname, to: new URL(href).hostname });
});
