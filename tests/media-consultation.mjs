import assert from 'node:assert/strict';
import test from 'node:test';
import { consultationImageUrl } from '../src/lib/optimized-media.ts';

test('before and after images follow the R2 move without changing unrelated URLs', () => {
  const old = 'https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev';
  const active = 'https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev';
  const path = '/consultation-section/before%20after.png';
  assert.equal(consultationImageUrl(old + path), active + path);
  for (const url of ['', active + path, old + '/other/image.png', old + '.example.org' + path]) {
    assert.equal(consultationImageUrl(url), url);
  }
});
