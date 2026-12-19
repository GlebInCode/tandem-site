// Yandex SmartCaptcha server-side token check.
// Docs: https://yandex.cloud/en/docs/smartcaptcha/concepts/validation
// POST https://smartcaptcha.cloud.yandex.ru/validate, x-www-form-urlencoded: secret, token, ip (ip optional).
// Answer JSON: {status: "ok"|"failed", message, host}. Branch on `status` only. The docs advise treating
// a non-200 answer as "ok"; an "ok" with an empty host may mean an internal failure.
export const VALIDATE_URL = 'https://smartcaptcha.cloud.yandex.ru/validate';

/** Returns 'ok' | 'failed' | 'missing' (no token: script blocked or not loaded, D-190) | 'unchecked' (Yandex unreachable, slow or broken: accept and mark). */
export async function checkCaptcha({ key, token, ip, fetch }) {
  if (token === undefined || token === null || token === '') return 'missing';
  if (typeof token !== 'string') return 'failed';
  try {
    const body = new URLSearchParams({ secret: key, token });
    if (ip && ip !== 'unknown') body.set('ip', ip);
    const res = await fetch(VALIDATE_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      signal: AbortSignal.timeout(5000),
    });
    if (res.status !== 200) return 'unchecked';
    const data = await res.json();
    if (data.status === 'failed') return 'failed';
    if (data.status === 'ok') return data.host ? 'ok' : 'unchecked';
    return 'unchecked';
  } catch {
    return 'unchecked';
  }
}
