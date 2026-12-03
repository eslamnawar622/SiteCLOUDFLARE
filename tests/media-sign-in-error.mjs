import assert from 'node:assert/strict';
import test from 'node:test';
import { adminSignInError } from '../src/lib/admin-sign-in-error.ts';
test('sign-in configuration errors do not wrongly ask the owner to enable popups', () => {
  assert.match(adminSignInError({code: 'auth/configuration-not-found'}), /غير مهيأة/);
  assert.match(adminSignInError({code: 'auth/unauthorized-domain'}), /عنوان المعاينة/);
  assert.match(adminSignInError({code: 'auth/operation-not-allowed'}), /غير مفعّل/);
  assert.match(adminSignInError({code: 'auth/popup-blocked'}), /منع نافذة/);
});
test('unknown provider messages and secrets never enter the rendered auth error', () => {
  const message = adminSignInError({code: 'unknown', message: 'private-token-and-provider-url'});
  assert.equal(message.includes('private-token'), false);
  assert.match(message, /تعذر تسجيل الدخول/);
});
