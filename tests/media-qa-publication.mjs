import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { registerHooks } from 'node:module';
import test from 'node:test';
import ts from 'typescript';

// The production helper modules execute unchanged against a deliberately local
// transaction transport. This proves their requested read/write boundaries and
// rollback behavior; it is not evidence of live Firestore permissions or rules.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
class Timestamp {
  constructor(seconds, nanoseconds = 0) {this.seconds = seconds; this.nanoseconds = nanoseconds;}
  toDate() {return new Date(this.seconds * 1000 + this.nanoseconds / 1e6);}
  static now() {return new Timestamp(1796300000, 123000000);}
}
const clone = value => {
  if (value instanceof Timestamp) return new Timestamp(value.seconds, value.nanoseconds);
  if (value instanceof Date) return new Date(value.getTime());
  if (Array.isArray(value)) return value.map(clone);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clone(item)]));
  return value;
};
let state;
const reset = entries => {state = {documents: new Map(Object.entries(entries || {}).map(([key, value]) => [key, clone(value)])), serial: 0, commits: 0, failCommit: false};};
const snapshot = reference => ({id: reference.path.split('/').at(-1), exists: () => state.documents.has(reference.path), data: () => clone(state.documents.get(reference.path))});
const patch = (current, value) => {
  const next = {...clone(current), ...clone(value)};
  for (const [key, item] of Object.entries(next)) if (item?.__delete) delete next[key];
  return next;
};
const transport = {
  Timestamp,
  collection(_db, name) {return {path: name};},
  doc(first, collection, id) {
    if (typeof collection === 'string') return {path: `${collection}/${id}`, id};
    const nextId = `new-${++state.serial}`;
    return {path: `${first.path}/${nextId}`, id: nextId};
  },
  query(collection, ...constraints) {return {...collection, constraints};},
  where(field, op, value) {return {kind: 'where', field, op, value};},
  orderBy() {return {kind: 'order'};}, startAfter() {return {kind: 'cursor'};},
  documentId() {return '__name__';}, limit(count) {return {kind: 'limit', count};},
  async getDocs(query) {
    let documents = [...state.documents].filter(([path]) => path.startsWith(`${query.path}/`) && path.split('/').length === 2);
    for (const condition of query.constraints || []) {
      if (condition.kind === 'where') documents = documents.filter(([, data]) => data[condition.field] === condition.value);
      if (condition.kind === 'limit') documents = documents.slice(0, condition.count);
    }
    const docs = documents.map(([path]) => snapshot({path}));
    return {docs, empty: docs.length === 0, size: docs.length};
  },
  async getDoc(reference) {return snapshot(reference);},
  async addDoc(collection, value) {const reference = {path: `${collection.path}/new-${++state.serial}`}; state.documents.set(reference.path, clone(value)); return {id: reference.path.split('/').at(-1)};},
  async updateDoc(reference, value) {state.documents.set(reference.path, patch(state.documents.get(reference.path), value));},
  async setDoc(reference, value, options) {state.documents.set(reference.path, options?.merge ? patch(state.documents.get(reference.path), value) : clone(value));},
  async deleteDoc(reference) {state.documents.delete(reference.path);},
  deleteField() {return {__delete: true};}, serverTimestamp() {return Timestamp.now();},
  onSnapshot() {return () => {};},
  async runTransaction(_db, action) {
    const writes = []; let writing = false;
    const result = await action({
      async get(reference) {assert.equal(writing, false, 'all Firestore reads must precede writes'); return snapshot(reference);},
      update(reference, value) {writing = true; writes.push({kind: 'update', reference, value});},
      set(reference, value, options) {writing = true; writes.push({kind: 'set', reference, value, options});},
      delete(reference) {writing = true; writes.push({kind: 'delete', reference});},
    });
    if (state.failCommit) throw new Error('fixture commit rejected');
    const next = new Map(state.documents);
    for (const write of writes) {
      if (write.kind === 'delete') {next.delete(write.reference.path); continue;}
      const existing = next.get(write.reference.path);
      if (write.kind === 'update' && !existing) throw new Error('missing document');
      next.set(write.reference.path, write.kind === 'update' || write.options?.merge ? patch(existing, write.value) : clone(write.value));
    }
    state.documents = next; state.commits++;
    return result;
  },
};
globalThis.__mediaPublicationQaTransport = transport;
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'firebase/firestore') return {url: 'qa:firestore', shortCircuit: true};
    if (specifier === '@/lib/firebase') return {url: 'qa:firebase', shortCircuit: true};
    const candidate = specifier.startsWith('@/') ? resolve(root, 'src', specifier.slice(2))
      : specifier.startsWith('.') && context.parentURL?.startsWith('file:') ? resolve(dirname(fileURLToPath(context.parentURL)), specifier) : null;
    if (candidate) for (const suffix of ['', '.ts', '.tsx', '.mjs', '.js']) {
      if (existsSync(candidate + suffix) && /\.(?:[cm]?js|tsx?)$/.test(candidate + suffix)) return {url: pathToFileURL(candidate + suffix).href, shortCircuit: true};
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url === 'qa:firebase') return {format: 'module', source: 'export const db = {fixture: true};', shortCircuit: true};
    if (url === 'qa:firestore') return {format: 'module', shortCircuit: true, source: Object.keys(transport).map(name => `export const ${name} = globalThis.__mediaPublicationQaTransport.${name};`).join('\n')};
    if (url.startsWith('file:') && /\.tsx?$/.test(url)) return {format: 'module', shortCircuit: true,
      source: ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText};
    return next(url, context);
  },
});
const offers = await import('../src/lib/firestore/offers.ts');
const projects = await import('../src/lib/firestore/projects.ts');
const products = await import('../src/lib/firestore/products.ts');
const settings = await import('../src/lib/firestore/settings.ts');
const {configuredPreparedMediaBase} = await import('../src/lib/prepared-media-storage.ts');
const existingOffer = {title: 'Existing', description: 'Old ready offer', status: 'current', startDate: Timestamp.now(), videoUrl: 'https://media.example/old.mp4'};
const nextOffer = {title: 'Replacement', description: 'New ready offer', videoUrl: 'https://media.example/new.mp4'};

function preparedImage(number) {
  const assetId = `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
  const base = configuredPreparedMediaBase(); assert.ok(base);
  const variant = (file, width, height, format, role) => ({key: `media/v1/${assetId}/${file}`,
    url: `${base}/media/v1/${assetId}/${file}`, width, height, format, role, bytes: 1200, sha256: 'a'.repeat(64)});
  const variants = [480, 960, 1600, 2400].map(width => variant(`image-${width}.webp`, width, Math.round(width * 2 / 3), 'webp', 'image'));
  variants.push(variant('fallback.jpg', 1600, 1067, 'jpg', 'fallback'));
  return {assetId, key: variants[3].key, url: variants[3].url, variants};
}
function preparedVideo(number) {
  const assetId = `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
  const base = configuredPreparedMediaBase(); assert.ok(base);
  const variant = (role, width, height, format, bytes) => ({key: `media/v1/${assetId}/${role}.${format}`,
    url: `${base}/media/v1/${assetId}/${role}.${format}`, width, height, format, role, bytes, sha256: 'b'.repeat(64)});
  const variants = [variant('mobile', 1280, 720, 'mp4', 1000000), variant('desktop', 1920, 1080, 'mp4', 2000000),
    variant('posterDesktop', 1600, 900, 'jpg', 50000), variant('posterMobile', 720, 405, 'jpg', 25000)];
  return {assetId, key: variants[1].key, url: variants[1].url, variants,
    posterUrlDesktop: variants[2].url, posterKeyDesktop: variants[2].key,
    posterUrlMobile: variants[3].url, posterKeyMobile: variants[3].key};
}

test('rejected offer publication commits neither archive nor replacement', async () => {
  reset({'offers/old': existingOffer}); const expected = await offers.getCurrentOffer();
  state.failCommit = true;
  await assert.rejects(offers.replaceCurrentOffer(nextOffer, expected), /commit rejected/);
  assert.equal(state.documents.get('offers/old').status, 'current');
  assert.equal(state.documents.has('settings/currentOfferPublication'), false);
  assert.equal([...state.documents.keys()].filter(key => key.startsWith('offers/')).length, 1);
});

test('offer replacement archives and publishes within one transaction', async () => {
  reset({'offers/old': existingOffer}); const expected = await offers.getCurrentOffer();
  const id = await offers.replaceCurrentOffer(nextOffer, expected);
  assert.equal(state.commits, 1);
  assert.equal(state.documents.get('offers/old').status, 'archived');
  assert.equal(state.documents.get(`offers/${id}`).status, 'current');
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, id);
});

test('initial null baseline cannot publish over an existing legacy current offer before pointer bootstrap', async () => {
  reset({'offers/legacy': existingOffer});
  await assert.rejects(offers.replaceCurrentOffer(nextOffer, null));
  assert.equal(state.documents.get('offers/legacy').status, 'current');
  assert.equal(state.documents.has('settings/currentOfferPublication'), false);
  assert.equal(state.documents.size, 1);
});

test('archive clears the publication slot so a later first offer can publish', async () => {
  reset(); const first = await offers.replaceCurrentOffer(nextOffer, null);
  await offers.archiveOffer(first);
  assert.equal(await offers.getCurrentOffer(), null);
  const second = await offers.replaceCurrentOffer({...nextOffer, title: 'After archive'}, null);
  assert.notEqual(first, second);
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, second);
  assert.equal(state.documents.get(`offers/${second}`).status, 'current');
});

test('soft removal retains the current offer and its media while freeing the publication slot', async () => {
  reset(); const first = await offers.replaceCurrentOffer(nextOffer, null);
  await offers.deleteOffer(first);
  assert.equal(await offers.getCurrentOffer(), null);
  assert.equal(state.documents.has(`offers/${first}`), true);
  assert.equal(state.documents.get(`offers/${first}`).isDeleted, true);
  assert.equal(state.documents.get(`offers/${first}`).videoUrl, nextOffer.videoUrl);
  assert.deepEqual(await offers.getArchivedOffers(), []);
  const second = await offers.replaceCurrentOffer({...nextOffer, title: 'After removal'}, null);
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, second);
});

test('restoring archived offer updates the slot and archives the previous current offer atomically', async () => {
  reset({'offers/restore': {...existingOffer, title: 'Archived', status: 'archived'}});
  const first = await offers.replaceCurrentOffer(nextOffer, null);
  const expectedCurrent = await offers.getCurrentOffer();
  const before = state.commits;
  await offers.setOfferAsCurrent('restore', expectedCurrent);
  assert.equal(state.commits, before + 1);
  assert.equal(state.documents.get(`offers/${first}`).status, 'archived');
  assert.equal(state.documents.get('offers/restore').status, 'current');
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, 'restore');
  const current = await offers.getCurrentOffer();
  const next = await offers.replaceCurrentOffer(nextOffer, current);
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, next);
});

test('stale restore cannot republish a soft-deleted offer or displace the current offer', async () => {
  reset({'offers/gone': {...existingOffer, status: 'archived', isDeleted: true}});
  const currentId = await offers.replaceCurrentOffer(nextOffer, null);
  const expected = await offers.getCurrentOffer();
  await assert.rejects(offers.setOfferAsCurrent('gone', expected));
  assert.equal(state.documents.get(`offers/${currentId}`).status, 'current');
  assert.equal(state.documents.get('settings/currentOfferPublication').offerId, currentId);
  assert.equal(state.documents.get('offers/gone').isDeleted, true);
});

test('stale editor cannot update an offer removed after the editor loaded', async () => {
  reset({'offers/archived': {...existingOffer, status: 'archived'}});
  const expected = (await offers.getArchivedOffers())[0];
  await offers.deleteOffer('archived');
  await assert.rejects(offers.updateOffer('archived', {videoUrl: 'https://media.example/stale.mp4'}, expected));
  assert.equal(state.documents.get('offers/archived').isDeleted, true);
  assert.equal(state.documents.get('offers/archived').videoUrl, existingOffer.videoUrl);
});

test('stale media edit cannot overwrite a changed project and JSON-restored Date base remains valid', async () => {
  reset({'projects/p1': {slug: 'p1', title: 'Original', location: '', type: '', year: 2026, description: '', shortDescription: '', mainImage: 'old', gallery: ['old'], galleryKeys: ['old'], featured: true, createdAt: Timestamp.now()}});
  const expected = (await projects.getAllProjects())[0];
  state.documents.get('projects/p1').title = 'Newer editor';
  await assert.rejects(projects.updateProject('p1', {mainImage: 'new'}, expected), /اتغيرت/);
  assert.equal(state.documents.get('projects/p1').mainImage, 'old');
  const fresh = JSON.parse(JSON.stringify((await projects.getAllProjects())[0]));
  await projects.updateProject('p1', {mainImage: 'ready'}, fresh);
  assert.equal(state.documents.get('projects/p1').mainImage, 'ready');
});

test('product crop/layout values are preserved in the editable revision and concurrent crop edits reject stale save', async () => {
  reset({'products/p1': {slug: 'p1', name: 'Product', category: '', price: 1, description: '', shortDescription: '', mainImage: 'old', gallery: ['old'], galleryKeys: ['old'], featured: false, createdAt: Timestamp.now(), cardWidth: 300, cardHeight: 200, imageFit: 'contain', imagePositionX: 30, imagePositionY: 40, imageZoom: 1.4}});
  const expected = (await products.getAllProducts())[0];
  for (const key of ['cardWidth', 'cardHeight', 'imageFit', 'imagePositionX', 'imagePositionY', 'imageZoom']) assert.equal(expected[key], state.documents.get('products/p1')[key]);
  state.documents.get('products/p1').imagePositionX = 80;
  await assert.rejects(products.updateProduct('p1', {mainImage: 'new', imagePositionX: 30}, expected), /اتغيرت/);
  assert.equal(state.documents.get('products/p1').imagePositionX, 80);
  assert.equal(state.documents.get('products/p1').mainImage, 'old');
});

test('stale hero/settings draft cannot overwrite a newer settings revision', async () => {
  reset({'settings/appSettings': {whatsappNumber: '1', heroDesktopVideoUrl: 'old', updatedAt: 1}});
  const expected = await settings.getSettings();
  state.documents.get('settings/appSettings').updatedAt = 2;
  state.documents.get('settings/appSettings').heroDesktopVideoUrl = 'newer';
  await assert.rejects(settings.updateSettings({heroDesktopVideoUrl: 'stale'}, expected), /اتغيرت/);
  assert.equal(state.documents.get('settings/appSettings').heroDesktopVideoUrl, 'newer');
});

for (const kind of ['project', 'product']) {
  test(`${kind} helper writes only encoded prepared metadata and preserves decoded optimistic revisions`, async () => {
    reset(); const first = preparedImage(1); const second = preparedImage(2);
    const adapter = kind === 'project'
      ? {add: projects.addProject, all: projects.getAllProjects, update: projects.updateProject, collection: 'projects'}
      : {add: products.addProduct, all: products.getAllProducts, update: products.updateProduct, collection: 'products'};
    const common = {slug: 'prepared-item', description: '', shortDescription: '', featured: true,
      mainImage: first.url, gallery: [first.url], galleryKeys: [first.key], galleryMedia: [first]};
    const item = kind === 'project' ? {...common, title: 'Prepared project', location: '', type: '', year: 2026, badgeText: ''}
      : {...common, name: 'Prepared product', category: '', price: 50, imageFit: 'contain', imagePositionX: 30, imagePositionY: 40, imageZoom: 1.4};
    const id = await adapter.add(item);
    let raw = state.documents.get(`${adapter.collection}/${id}`);
    assert.equal(Object.hasOwn(raw, 'galleryMedia'), false);
    assert.equal(raw.galleryMediaJson.length, 1);
    assert.equal(typeof raw.galleryMediaJson[0], 'string');
    assert.equal(JSON.parse(raw.galleryMediaJson[0]).assetId, first.assetId);
    const baseline = (await adapter.all())[0];
    assert.equal(baseline.galleryMedia[0].assetId, first.assetId);
    assert.equal(baseline.galleryMedia[0].variants.length, 5);
    assert.equal(Object.hasOwn(baseline, 'galleryMediaJson'), false);
    await adapter.update(id, {mainImage: second.url, gallery: [second.url], galleryKeys: [second.key], galleryMedia: [second]}, baseline);
    raw = state.documents.get(`${adapter.collection}/${id}`);
    assert.equal(Object.hasOwn(raw, 'galleryMedia'), false);
    assert.equal(JSON.parse(raw.galleryMediaJson[0]).assetId, second.assetId);
    assert.equal((await adapter.all())[0].galleryMedia[0].assetId, second.assetId);
    await assert.rejects(adapter.update(id, {mainImage: first.url, galleryMedia: [first]}, baseline), /اتغيرت/);
    assert.equal(state.documents.get(`${adapter.collection}/${id}`).mainImage, second.url);
  });
}

test('settings wire encoding returns a decoded reusable baseline and explicit null supersedes retained legacy metadata', async () => {
  const image = preparedImage(3); const video = preparedVideo(4);
  reset({'settings/appSettings': {whatsappNumber: '20123456789', heroTitle: 'Initial', updatedAt: 1}});
  const baseline = await settings.getSettings();
  const saved = await settings.updateSettings({logoMedia: image, logoUrl: image.url, logoKey: image.key,
    heroDesktopMedia: video, heroDesktopVideoUrl: video.url}, baseline);
  let raw = state.documents.get('settings/appSettings');
  assert.equal(Object.hasOwn(raw, 'logoMedia'), false);
  assert.equal(Object.hasOwn(raw, 'heroDesktopMedia'), false);
  assert.equal(typeof raw.logoMediaJson, 'string'); assert.equal(typeof raw.heroDesktopMediaJson, 'string');
  assert.equal(saved.logoMedia.assetId, image.assetId); assert.equal(saved.heroDesktopMedia.assetId, video.assetId);
  assert.equal(Object.hasOwn(saved, 'heroDesktopMediaJson'), false);
  assert.deepEqual(await settings.getSettings(), saved);
  const again = await settings.updateSettings({heroTitle: 'Updated title'}, saved);
  assert.equal(again.heroDesktopMedia.assetId, video.assetId);
  assert.equal(again.heroTitle, 'Updated title');
  raw = state.documents.get('settings/appSettings');
  raw.heroDesktopMedia = video; // Old nested fields remain unchanged during migration.
  const cleared = await settings.updateSettings({heroDesktopMedia: null, heroDesktopVideoUrl: ''}, again);
  assert.equal(state.documents.get('settings/appSettings').heroDesktopMediaJson, 'null');
  assert.equal(state.documents.get('settings/appSettings').heroDesktopMedia.assetId, video.assetId);
  assert.equal(cleared.heroDesktopMedia, null);
  assert.equal((await settings.getSettings()).heroDesktopMedia, null);
  await assert.rejects(settings.updateSettings({heroTitle: 'Stale title'}, saved), /اتغيرت/);
});

test('offer helpers encode archived and atomic current media, decode it and reject stale media replacement', async () => {
  const image = preparedImage(5); const video = preparedVideo(6); const newer = preparedVideo(7);
  const payload = {...nextOffer, imageUrl: image.url, imageKey: image.key, imageMedia: image,
    videoUrl: video.url, videoKey: video.key, videoMedia: video,
    posterUrlDesktop: video.posterUrlDesktop, posterKeyDesktop: video.posterKeyDesktop,
    posterUrlMobile: video.posterUrlMobile, posterKeyMobile: video.posterKeyMobile};
  reset();
  const archivedId = await offers.addArchivedOffer(payload);
  let raw = state.documents.get(`offers/${archivedId}`);
  assert.equal(Object.hasOwn(raw, 'imageMedia'), false); assert.equal(Object.hasOwn(raw, 'videoMedia'), false);
  assert.equal(JSON.parse(raw.imageMediaJson).assetId, image.assetId);
  assert.equal((await offers.getArchivedOffers())[0].videoMedia.assetId, video.assetId);
  const currentId = await offers.replaceCurrentOffer(payload, null);
  raw = state.documents.get(`offers/${currentId}`);
  assert.equal(Object.hasOwn(raw, 'videoMedia'), false);
  assert.equal(JSON.parse(raw.videoMediaJson).assetId, video.assetId);
  const baseline = await offers.getCurrentOffer();
  assert.equal(baseline.videoMedia.assetId, video.assetId);
  assert.equal(Object.hasOwn(baseline, 'videoMediaJson'), false);
  await offers.updateOffer(currentId, {videoMedia: newer, videoUrl: newer.url, videoKey: newer.key}, baseline);
  assert.equal(JSON.parse(state.documents.get(`offers/${currentId}`).videoMediaJson).assetId, newer.assetId);
  assert.equal((await offers.getCurrentOffer()).videoMedia.assetId, newer.assetId);
  await assert.rejects(offers.updateOffer(currentId, {videoMedia: video, videoUrl: video.url}, baseline), /اتغيرت/);
});

test('corrupt encoded metadata never revives legacy nested values or changes legacy display URLs', async () => {
  const image = preparedImage(8); const video = preparedVideo(9);
  const legacyUrl = 'https://legacy.example.com/retained.jpg';
  const legacyVideo = 'https://legacy.example.com/retained.mp4';
  const common = {slug: 'legacy', description: '', shortDescription: '', mainImage: legacyUrl,
    gallery: [legacyUrl], galleryKeys: ['old-key'], galleryMedia: [image], galleryMediaJson: ['{broken'],
    featured: true, createdAt: Timestamp.now()};
  reset({'projects/p1': {...common, title: 'Legacy project', location: '', type: '', year: 2026},
    'products/p1': {...common, name: 'Legacy product', category: '', price: 5},
    'settings/appSettings': {whatsappNumber: '20123456789', heroDesktopVideoUrl: legacyVideo,
      heroDesktopMedia: video, heroDesktopMediaJson: '{broken', updatedAt: 1},
    'offers/o1': {...existingOffer, videoUrl: legacyVideo, videoMedia: video, videoMediaJson: '{broken'}});
  for (const item of [(await projects.getAllProjects())[0], (await products.getAllProducts())[0]]) {
    assert.deepEqual(item.galleryMedia, []); assert.deepEqual(item.gallery, [legacyUrl]); assert.equal(item.mainImage, legacyUrl);
  }
  const decodedSettings = await settings.getSettings();
  assert.equal(decodedSettings.heroDesktopMedia, null); assert.equal(decodedSettings.heroDesktopVideoUrl, legacyVideo);
  const decodedOffer = await offers.getCurrentOffer();
  assert.equal(decodedOffer.videoMedia, undefined); assert.equal(decodedOffer.videoUrl, legacyVideo);
});

test('settings helper serializes eight hero buttons while retaining legacy storage and a reusable decoded revision', async () => {
  const legacy = [{id: 'legacy', text: 'Existing', link: '/old', linkType: 'custom', style: 'primary'}];
  const hrefs = ['/projects', '/products', '#offers', '/#consultation', 'https://example.com/portfolio',
    'mailto:info@example.com', 'tel:+201234567890', '/'];
  const buttons = hrefs.map((link, index) => ({id: `button-${index}`, text: `زر ${index + 1}`, link,
    linkType: 'custom', style: index % 2 ? 'secondary' : 'primary'}));
  reset({'settings/appSettings': {whatsappNumber: '20123456789', updatedAt: 1, heroButtons: legacy}});
  const baseline = await settings.getSettings();
  const saved = await settings.updateSettings({heroButtons: buttons}, baseline);
  let raw = state.documents.get('settings/appSettings');
  assert.deepEqual(raw.heroButtons, legacy, 'the merge must not mutate the retained legacy array');
  assert.equal(typeof raw.heroButtonsJson, 'string');
  assert.deepEqual(JSON.parse(raw.heroButtonsJson), buttons);
  assert.deepEqual(saved.heroButtons, buttons);
  assert.equal(Object.hasOwn(saved, 'heroButtonsJson'), false);
  assert.deepEqual(await settings.getSettings(), saved);
  const updated = await settings.updateSettings({heroTitle: 'Unrelated title edit'}, saved);
  assert.deepEqual(updated.heroButtons, buttons);
  raw = state.documents.get('settings/appSettings');
  raw.heroButtonsJson = JSON.stringify(buttons.map((button, index) => index ? button : {...button, link: '/another-session'}));
  await assert.rejects(settings.updateSettings({heroButtons: buttons}, updated), /اتغيرت/);
  assert.equal(JSON.parse(state.documents.get('settings/appSettings').heroButtonsJson)[0].link, '/another-session');
});

test('settings helper rejects executable or credential-bearing hero links and unsafe JSON never revives legacy buttons', async () => {
  const safe = {id: 'safe', text: 'Safe button', link: '/projects', linkType: 'custom', style: 'primary'};
  reset({'settings/appSettings': {whatsappNumber: '20123456789', updatedAt: 1, heroButtons: [safe]}});
  const baseline = await settings.getSettings();
  for (const link of ['javascript:alert(1)', 'data:text/html,<script>alert(1)</script>', '//evil.example/path',
    'https://user:password@evil.example/path', 'https:\\evil.example/path', '\u0000https://example.com', 'vbscript:msgbox(1)']) {
    await assert.rejects(settings.updateSettings({heroButtons: [{...safe, link}]}, baseline));
  }
  assert.equal(state.commits, 0);
  assert.equal(Object.hasOwn(state.documents.get('settings/appSettings'), 'heroButtonsJson'), false);
  state.documents.get('settings/appSettings').heroButtonsJson = JSON.stringify([{...safe, link: 'javascript:alert(1)'}]);
  assert.deepEqual((await settings.getSettings()).heroButtons, []);
  assert.deepEqual(state.documents.get('settings/appSettings').heroButtons, [safe]);
});
