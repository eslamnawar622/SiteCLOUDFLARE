import assert from 'node:assert/strict';
import test from 'node:test';
import { assertExpectedContent, contentRevision, sanitizeContent } from '../src/lib/content-revision.ts';

test('restored JSON dates and optional undefined fields retain the loaded revision', () => {
  const loaded = { title: 'Fixture', createdAt: new Date('2026-12-03T10:00:00Z'), gallery: ['a', 'b'], optional: undefined };
  const restored = JSON.parse(JSON.stringify(loaded));
  assert.equal(contentRevision(loaded), contentRevision(restored));
  assert.doesNotThrow(() => assertExpectedContent(loaded, restored));
});
test('changes outside the media field also reject a stale editor', () => {
  const base = { title: 'Before', gallery: ['same-ready-media'] };
  assert.throws(() => assertExpectedContent({ ...base, title: 'Edited elsewhere' }, base), /جلسة تانية/);
  assert.throws(() => assertExpectedContent(null, base), /جلسة تانية/);
  assert.throws(() => assertExpectedContent(base, null), /جلسة تانية/);
  assert.throws(() => assertExpectedContent({ ...base, gallery: ['second', 'same-ready-media'] }, base), /جلسة تانية/);
});
test('sanitization preserves originals and sentinels and never mutates the draft', () => {
  class Sentinel {}
  const sentinel = new Sentinel();
  const input = { a: undefined, nested: { b: undefined, retained: true }, date: new Date(0), sentinel };
  const result = sanitizeContent(input);
  assert.equal(Object.hasOwn(result, 'a'), false);
  assert.deepEqual(result.nested, { retained: true });
  assert.equal(Object.hasOwn(input, 'a'), true);
  assert.equal(result.sentinel, sentinel);
  assert.equal(result.date, input.date);
  assert.throws(() => sanitizeContent([undefined]), /غير صالحة/);
});
