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

test('only public media paths use the new CDN, preserving signed URLs', async () => {
  const {optimizedMediaUrl} = await import('../src/lib/optimized-media.ts');
  const origin = 'https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev';
  for (const path of ['/media/v1/id/mobile.mp4','/media/v1/id/posterDesktop.jpg','/consultation-section/a.png']) {
    assert.equal(optimizedMediaUrl(origin + path), 'https://media.axisdesigns-studio.com' + path);
  }
  for (const url of [origin + '/private/a',origin + '/media/v1/id/a.mp4?signature=x',origin+'.example.com/media/v1/id/a.mp4']) {
    assert.equal(optimizedMediaUrl(url),url);
  }
  assert.match(optimizedMediaUrl(origin+'/hero-videos/1783537556077_video.mp4'), /^https:\/\/media\.axisdesigns-studio\.com\/media\/hero-desktop\./);
});
