import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePhone, validateLead } from '../src/validate.js';
import { lead } from './helpers.js';

test('phone: accepted forms normalise to +7XXXXXXXXXX', () => {
  for (const p of ['+7 (985) 447-41-00', '8 985 447 41 00', '89854474100', '9854474100', '+79854474100', '7 495 123-45-67', 9854474100]) {
    assert.match(normalizePhone(p), /^\+7[3489]\d{9}$/, String(p));
  }
  assert.equal(normalizePhone('8 (985) 447-41-00'), '+79854474100');
});

test('phone: rejects wrong length, junk and fake patterns', () => {
  for (const p of ['', '123', '+7 985 447 41', '+7 985 447 41 000', '+1 985 447 41 00 1', 'abc', '1234567890', '0987654321',
    '+7 999 999 99 99', '+7 000 000 00 00', '+7 123 456 78 90', '+7 222 222 22 22', null, undefined, {}, []]) {
    assert.equal(normalizePhone(p), null, JSON.stringify(p));
  }
});

test('validate: unknown form, no consent, bad fields give the field name', () => {
  assert.equal(validateLead({ ...lead(), form: 'x' }).error, 'form');
  assert.equal(validateLead({ ...lead(), consent: 'true' }).error, 'consent');
  assert.equal(validateLead({ ...lead(), consent: false }).error, 'consent');
  assert.equal(validateLead({ ...lead(), phone: '111' }).error, 'phone');
  assert.equal(validateLead({ ...lead(), name: 'я'.repeat(81) }).error, 'name');
  assert.equal(validateLead({ ...lead(), comment: 'я'.repeat(1001) }).error, 'comment');
  assert.equal(validateLead({ ...lead(), consentVersion: '' }).error, 'consentVersion');
  assert.ok(validateLead({ ...lead(), name: 'я'.repeat(80), comment: 'я'.repeat(1000) }).value);
});

test('validate: review needs rating and text, phone is optional, publishConsent stored as given', () => {
  const review = { ...lead(), form: 'review', phone: undefined, rating: 5, text: 'Хорошо', publishConsent: false };
  const ok = validateLead(review);
  assert.equal(ok.value.phone, null);
  assert.equal(ok.value.publishConsent, false);
  assert.equal(validateLead({ ...review, publishConsent: true }).value.publishConsent, true);
  assert.equal(validateLead({ ...review, rating: 6 }).error, 'rating');
  assert.equal(validateLead({ ...review, rating: '5' }).error, 'rating');
  assert.equal(validateLead({ ...review, text: '' }).error, 'text');
  assert.equal(validateLead({ ...review, text: 'я'.repeat(3001) }).error, 'text');
  assert.equal(validateLead({ ...review, phone: '12' }).error, 'phone');
});

test('validate: links in comment or review text mark the lead suspect', () => {
  for (const c of ['см. http://x.ru', 'https://a.b', 'www.site', 'x.ru/page', 'WWW.SITE']) {
    assert.equal(validateLead({ ...lead(), comment: c }).suspect, true, c);
  }
  assert.equal(validateLead({ ...lead(), comment: 'без ссылок' }).suspect, false);
  assert.equal(validateLead({ ...lead(), form: 'review', rating: 4, text: 'пишите на www.spam' }).suspect, true);
});

test('validate: control characters and newlines are stripped from one-line fields', () => {
  const v = validateLead({ ...lead(), name: 'Иван\r\nBcc: x@y', service: 'a\u0000b' }).value;
  assert.equal(v.name, 'Иван Bcc: x@y');
  assert.equal(v.service, 'a b');
});
