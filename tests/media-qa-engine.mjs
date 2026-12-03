import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';
import { registerHooks } from 'node:module';
import { createHash } from 'node:crypto';
import test from 'node:test';
import ts from 'typescript';

// Execute the actual TypeScript modules, not a copied implementation. No build,
// browser, live provider request, credential, fixture write or cloud mutation.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
registerHooks({
  resolve(specifier, context, next) {
    // Next's extensionless server subpath is normally handled by its bundler;
    // native Node ESM needs the installed file's explicit .js extension.
    if (specifier === 'next/server') return next('next/server.js', context);
    const candidate = specifier.startsWith('@/')
      ? resolve(root, 'src', specifier.slice(2))
      : specifier.startsWith('.') && context.parentURL?.startsWith('file:')
        ? resolve(dirname(fileURLToPath(context.parentURL)), specifier) : null;
    if (candidate) {
      for (const suffix of ['', '.ts', '.tsx', '.mjs', '.js']) {
        if (existsSync(candidate + suffix) && /\.(?:[cm]?js|tsx?)$/.test(candidate + suffix)) {
          return { url: pathToFileURL(candidate + suffix).href, shortCircuit: true };
        }
      }
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith('file:') && /\.tsx?$/.test(url)) {
      return {
        format: 'module', shortCircuit: true,
        source: ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
          compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
        }).outputText,
      };
    }
    return next(url, context);
  },
});

const { MediaJobs, MediaError, MediaConflict, LEASE_MS, POLL_MS } = await import('../src/lib/media/engine.ts');

const copy = value => structuredClone(value);
const original = { version: 1, format: 'jpg', bytes: 80, width: 800, height: 600, identity: 'asset:qa-source:v1', etag: 'source-digest' };
const input = {kind: 'image', purpose: 'project', fileName: 'original.jpg', bytes: 80, contentType: 'image/jpeg'};

function harness({variantCount = 5} = {}) {
  let time = 10_000;
  let revision = 0;
  const records = new Map();
  const counts = {authorize: 0, quota: 0, inspect: 0, prepare: 0, original: 0, variant: 0, verify: 0};
  const specs = Array.from({length: variantCount}, (_, index) => ({
    id: `image-${index}`, role: index === variantCount - 1 ? 'fallback' : 'image',
    transformation: `w_${480 + index * 100}`, maxWidth: 480 + index * 100,
    format: index === variantCount - 1 ? 'jpg' : 'webp',
  }));
  let available = [];
  const store = {
    async read(id) { const entry = records.get(id); return entry ? copy(entry) : null; },
    async write(job, expected) {
      const previous = records.get(job.id);
      if ((!previous && expected !== null) || (previous && previous.etag !== expected)) throw new MediaConflict();
      const etag = `r${++revision}`;
      records.set(job.id, {job: copy(job), etag});
      return etag;
    },
  };
  const processor = {
    authorize() {counts.authorize++; return {url: 'https://api.cloudinary.com/v1_1/test/image/upload', fields: {signature: 'test-signature'}};},
    specifications() {return copy(specs);},
    async assertQuota() {counts.quota++;},
    async inspect() {counts.inspect++; return {original: copy(original), variants: copy(available)};},
    async prepare() {
      counts.prepare++;
      available = specs.map(spec => ({...copy(original), id: spec.id, format: spec.format, bytes: 20}));
    },
    async copyOriginal(job) {counts.original++; return {key: `originals/${job.id}`, bytes: original.bytes, sha256: 'original-sha'};},
    async copyVariant(job, spec, asset) {
      counts.variant++;
      return {url: `https://media.example.com/${job.id}/${spec.id}.${spec.format}`,
        key: `${job.id}/${spec.id}.${spec.format}`, width: 480, height: 360,
        bytes: asset.bytes, format: spec.format, role: spec.role, sha256: `hash-${spec.id}`};
    },
    async verifyCopies() {counts.verify++; return true;},
  };
  const jobs = new MediaJobs(store, processor, () => time);
  const tick = (milliseconds = POLL_MS + 1) => {time += milliseconds;};
  const create = () => jobs.create('owner-a', input);
  const drain = async id => {
    let status;
    for (let i = 0; i < variantCount + 8; i++) {
      tick(); status = await jobs.get(id, 'owner-a');
      if (status.status === 'ready' || status.status === 'failed') break;
    }
    return status;
  };
  return {jobs, store, processor, counts, records, specs, tick, create, drain};
}

test('foreign owners cannot inspect, complete or retry another owner job', async () => {
  const h = harness(); const created = await h.create();
  for (const operation of ['get', 'complete', 'retry']) {
    await assert.rejects(h.jobs[operation](created.jobId, 'owner-b'), error => error instanceof MediaError && error.status === 404);
  }
  assert.equal(h.counts.inspect, 0);
  assert.equal(h.counts.original, 0);
  assert.equal(h.records.get(created.jobId).job.state, 'uploaded');
});

test('quota failure creates no job and issues no provider upload authorization', async () => {
  const h = harness(); h.processor.assertQuota = async () => {throw new MediaError('quota', 429, 'quota', true);};
  await assert.rejects(h.create(), error => error.status === 429);
  assert.equal(h.records.size, 0); assert.equal(h.counts.authorize, 0);
});

test('ready job reads and duplicate completion never prepare or copy again', async () => {
  const h = harness(); const created = await h.create();
  await h.jobs.complete(created.jobId, 'owner-a');
  const ready = await h.drain(created.jobId);
  assert.equal(ready.status, 'ready');
  const counts = {...h.counts};
  for (let i = 0; i < 10; i++) {
    assert.equal((await h.jobs.get(created.jobId, 'owner-a')).status, 'ready');
    assert.equal((await h.jobs.complete(created.jobId, 'owner-a')).status, 'ready');
    assert.equal((await h.jobs.notified(created.jobId)).status, 'ready');
  }
  assert.deepEqual(h.counts, counts);
  assert.equal(counts.prepare, 1);
  assert.ok(ready.result.variants.every(variant => variant.url.startsWith('https://media.example.com/')));
  assert.equal(JSON.stringify(ready.result).includes('cloudinary.com'), false);
  assert.equal(JSON.stringify(ready).includes('test-signature'), false);
});

test('missing derivative never publishes a partial media result', async () => {
  const h = harness();
  h.processor.prepare = async () => {h.counts.prepare++;};
  const created = await h.create(); await h.jobs.complete(created.jobId, 'owner-a');
  for (let i = 0; i < 12; i++) {
    h.tick(); const response = await h.jobs.get(created.jobId, 'owner-a');
    assert.notEqual(response.status, 'ready'); assert.equal(response.result, undefined);
  }
  assert.equal(h.counts.verify, 0);
});

test('failed final verification preserves copies but exposes no ready result', async () => {
  const h = harness(); h.processor.verifyCopies = async () => false;
  const created = await h.create(); await h.jobs.complete(created.jobId, 'owner-a');
  const result = await h.drain(created.jobId);
  assert.equal(result.status, 'failed'); assert.equal(result.result, undefined);
  const job = h.records.get(created.jobId).job;
  assert.ok(job.originalCopy); assert.equal(Object.keys(job.copied).length, h.specs.length);
});

test('stale lease holder cannot overwrite a successor state after completing an external copy', async () => {
  const h = harness(); const created = await h.create();
  let release; let entered;
  const enteredPromise = new Promise(resolve => {entered = resolve;});
  h.processor.copyOriginal = async job => {
    h.counts.original++; entered(); await new Promise(resolve => {release = resolve;});
    return {key: `originals/${job.id}`, bytes: original.bytes, sha256: 'sha'};
  };
  const first = h.jobs.complete(created.jobId, 'owner-a');
  await enteredPromise;
  h.tick(LEASE_MS + 1);
  const latest = await h.store.read(created.jobId);
  await h.store.write({...latest.job, state: 'failed', error: 'successor state', retryable: false, lease: undefined}, latest.etag);
  release(); const result = await first;
  assert.equal(result.status, 'failed');
  assert.equal(h.records.get(created.jobId).job.error, 'successor state');
  assert.equal(h.records.get(created.jobId).job.originalCopy, undefined);
});

test('provider notifications can drain ready stages after browser closes without client polls', async () => {
  const h = harness(); const created = await h.create();
  let response;
  // A callback may drain a bounded number of stages in one invocation. No
  // artificial clock advancement, client get(), complete() or retry() occurs.
  for (let i = 0; i < 12; i++) {
    response = await h.jobs.notified(created.jobId);
    if (response.status === 'ready') break;
  }
  assert.equal(response.status, 'ready');
  assert.equal(h.counts.prepare, 1);
});

test('accepted-but-delayed preparation is not silently re-encoded by status polling', async () => {
  const h = harness();
  h.processor.prepare = async () => {h.counts.prepare++;};
  const created = await h.create(); await h.jobs.complete(created.jobId, 'owner-a');
  h.tick(); await h.jobs.get(created.jobId, 'owner-a');
  assert.equal(h.counts.prepare, 1);
  h.tick(121_000); await h.jobs.get(created.jobId, 'owner-a');
  assert.equal(h.counts.prepare, 1, 'provider may still be processing; polling must not spend another eager transformation');
});

test('expired ambiguous preparation restarts only after explicit owner confirmation', async () => {
  const h = harness();
  h.processor.prepare = async () => {h.counts.prepare++;};
  const created = await h.create(); await h.jobs.complete(created.jobId, 'owner-a');
  h.tick(); await h.jobs.get(created.jobId, 'owner-a');
  assert.equal(h.counts.prepare, 1);
  h.tick(30 * 60 * 1000 + 1);
  const expired = await h.jobs.get(created.jobId, 'owner-a');
  assert.equal(expired.status, 'failed');
  assert.equal(expired.requiresPreparationConfirmation, true);
  assert.equal((await h.jobs.retry(created.jobId, 'owner-a')).status, 'failed');
  assert.equal(h.counts.prepare, 1);
  const restarted = await h.jobs.retry(created.jobId, 'owner-a', {restartPreparation: true});
  assert.equal(restarted.status, 'processing');
  assert.equal(h.counts.prepare, 2);
  assert.equal(h.counts.original, 1, 'the retained original must not be uploaded/copied again');
});

test('late ready provider variants beat confirmed restart and reuse retained original without re-encoding', async () => {
  const h = harness();
  h.processor.prepare = async () => {h.counts.prepare++;};
  const created = await h.create(); await h.jobs.complete(created.jobId, 'owner-a');
  h.tick(); await h.jobs.get(created.jobId, 'owner-a');
  h.tick(30 * 60 * 1000 + 1);
  assert.equal((await h.jobs.get(created.jobId, 'owner-a')).requiresPreparationConfirmation, true);
  h.processor.inspect = async () => ({original: copy(original), variants: h.specs.map(spec => ({
    ...copy(original), id: spec.id, format: spec.format, bytes: 20,
  }))});
  await h.jobs.retry(created.jobId, 'owner-a', {restartPreparation: true});
  const ready = await h.drain(created.jobId);
  assert.equal(ready.status, 'ready');
  assert.equal(h.counts.prepare, 1);
  assert.equal(h.counts.original, 1);
});

test('actual provider metadata rejects changed type, bytes and excessive duration before preparation', async () => {
  const {v2: cloudinary} = await import('cloudinary');
  const {CloudinaryR2Processor} = await import('../src/lib/media/processor.ts');
  const saved = {};
  for (const name of ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET']) {
    saved[name] = process.env[name]; process.env[name] = 'test-only';
  }
  const previousResource = cloudinary.api.resource;
  try {
    const processor = new CloudinaryR2Processor({}, 'private', 'public', 'https://media.example.com');
    const h = harness(); const created = await h.create(); const job = h.records.get(created.jobId).job;
    const resource = {...original, public_id: job.providerPublicId, resource_type: 'image', type: 'authenticated'};
    for (const changed of [{resource_type: 'raw'}, {bytes: original.bytes + 1}, {width: 0}, {type: 'upload'}]) {
      cloudinary.api.resource = async () => ({...resource, ...changed});
      await assert.rejects(processor.inspect(job), error => error instanceof MediaError);
    }
    const videoJob = {...job, input: {...input, kind: 'video', purpose: 'hero', contentType: 'video/mp4'}};
    cloudinary.api.resource = async () => ({...resource, resource_type: 'video', format: 'mp4', duration: 181});
    await assert.rejects(processor.inspect(videoJob), error => error.code === 'duration');
  } finally {
    cloudinary.api.resource = previousResource;
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('real Admin API metadata without etag pins immutable asset_id and version', async () => {
  const {v2: cloudinary} = await import('cloudinary');
  const {CloudinaryR2Processor} = await import('../src/lib/media/processor.ts');
  const names = ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET'];
  const previousEnv = Object.fromEntries(names.map(name => [name, process.env[name]]));
  for (const name of names) process.env[name] = 'test-only';
  const previousResource = cloudinary.api.resource;
  try {
    const h = harness(); const created = await h.create(); const job = h.records.get(created.jobId).job;
    job.input.bytes = 74149;
    cloudinary.api.resource = async () => ({
      asset_id: '733e8c3b6ceecf70e1ec6d1dd3110d44', version: 1796307943,
      bytes: 74149, width: 1080, height: 1920, format: 'jpg',
      public_id: job.providerPublicId, type: 'authenticated', resource_type: 'image', derived: [],
    });
    const processor = new CloudinaryR2Processor({}, 'private', 'public', 'https://media.example.com');
    const inspection = await processor.inspect(job);
    assert.equal(inspection.original.identity, 'asset:733e8c3b6ceecf70e1ec6d1dd3110d44:v1796307943');
    assert.equal(inspection.original.etag, undefined, 'immutable provider identity is not a content digest');
    assert.equal(inspection.original.bytes, 74149);
    assert.deepEqual(inspection.variants, []);
  } finally {
    cloudinary.api.resource = previousResource;
    for (const [name, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('video inspection requests media metadata and distinguishes missing duration from an excessive real duration', async () => {
  const {v2: cloudinary} = await import('cloudinary');
  const {CloudinaryR2Processor} = await import('../src/lib/media/processor.ts');
  const names = ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET'];
  const previousEnv = Object.fromEntries(names.map(name => [name, process.env[name]]));
  for (const name of names) process.env[name] = 'test-only';
  const previousResource = cloudinary.api.resource;
  try {
    const h = harness(); const created = await h.create();
    const job = h.records.get(created.jobId).job;
    job.input = {...input, kind: 'video', purpose: 'hero', contentType: 'video/mp4', fileName: 'clip.mp4'};
    const raw = {asset_id: '733e8c3b6ceecf70e1ec6d1dd3110d44', version: 1796307943,
      bytes: input.bytes, width: 1280, height: 720, format: 'mp4', public_id: job.providerPublicId,
      type: 'authenticated', resource_type: 'video', derived: []};
    cloudinary.api.resource = async (_id, options) => {assert.equal(options.media_metadata, true); return raw;};
    const processor = new CloudinaryR2Processor({}, 'private', 'public', 'https://media.example.com');
    await assert.rejects(processor.inspect(job), error => error.code === 'provider_metadata' && error.status === 503 && error.retryable === true);
    cloudinary.api.resource = async () => ({...raw, duration: 181});
    await assert.rejects(processor.inspect(job), error => error.code === 'duration' && error.status === 400 && error.retryable === false);
    cloudinary.api.resource = async () => ({...raw, duration: 15.583333});
    assert.equal((await processor.inspect(job)).original.duration, 15.583333);
  } finally {
    cloudinary.api.resource = previousResource;
    for (const [name, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('missing admin bearer is denied before media service configuration or provider access', async () => {
  const {POST} = await import('../src/app/api/media/uploads/route.ts');
  const response = await POST(new Request('https://site.example/api/media/uploads', {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(input),
  }));
  assert.equal(response.status, 401);
});

test('actual streaming R2 copy rejects equal-length stored corruption', async () => {
  const {CloudinaryR2Processor} = await import('../src/lib/media/processor.ts');
  const envNames = ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET'];
  const previousEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  for (const name of envNames) process.env[name] = 'test-only';
  const sourceBytes = Buffer.from('VALID-SOURCE-BYTES');
  const previousFetch = globalThis.fetch;
  let stored;
  let corrupt = false;
  const destinations = [];
  const client = {
    config: {endpoint: async () => ({protocol: 'https:', hostname: 'r2.example.com'}), forcePathStyle: true},
    async send(command) {
      const value = command.input;
      if (command.constructor.name === 'PutObjectCommand') {
        stored = {bytes: Buffer.from(value.Body), metadata: value.Metadata};
        destinations.push(value.Bucket); return {ETag: 'object-etag'};
      }
      if (command.constructor.name === 'HeadObjectCommand') return {ContentLength: stored.bytes.length, Metadata: stored.metadata};
      if (command.constructor.name === 'GetObjectCommand') {
        const bytes = Buffer.from(stored.bytes); if (corrupt) bytes[0] ^= 1;
        return {ContentLength: bytes.length, Body: {transformToWebStream: () => new ReadableStream({
          start(controller) {controller.enqueue(bytes); controller.close();},
        })}};
      }
      throw new Error(`Unexpected storage command: ${command.constructor.name}`);
    },
  };
  try {
    globalThis.fetch = async url => {
      const parsed = new URL(url);
      assert.equal(parsed.hostname, 'res.cloudinary.com');
      assert.ok(parsed.pathname.includes('/authenticated/'));
      return new Response(sourceBytes, {headers: {'Content-Type': 'image/jpeg', 'Content-Length': String(sourceBytes.length)}});
    };
    const processor = new CloudinaryR2Processor(client, 'private-originals', 'public-derivatives', 'https://media.example.com');
    const h = harness(); const created = await h.create(); const job = h.records.get(created.jobId).job;
    const source = {...original, bytes: sourceBytes.length};
    const copied = await processor.copyOriginal(job, source);
    assert.equal(copied.sha256, createHash('sha256').update(sourceBytes).digest('hex'));
    assert.deepEqual(destinations, ['private-originals']);
    corrupt = true;
    await assert.rejects(processor.copyOriginal(job, source), error => error instanceof MediaError && error.code === 'copy_verify');
  } finally {
    globalThis.fetch = previousFetch;
    for (const [name, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('actual webhook verification rejects tampering, stale timestamps and foreign asset identities', async () => {
  const {verifyMediaWebhook} = await import('../src/lib/media/processor.ts');
  const envNames = ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET'];
  const previousEnv = Object.fromEntries(envNames.map(name => [name, process.env[name]]));
  for (const name of envNames) process.env[name] = 'test-only';
  try {
    const timestamp = String(Math.floor(Date.now() / 1000));
    const jobId = '4a2e8ea1-daa4-4c3a-89c6-529d1912aeb6';
    const body = JSON.stringify({public_id: `axis-site/pipeline-v1/${jobId}`});
    const signature = createHash('sha1').update(body + timestamp + 'test-only').digest('hex');
    assert.equal(verifyMediaWebhook(body, timestamp, signature).jobId, jobId);
    assert.throws(() => verifyMediaWebhook(body + ' ', timestamp, signature), error => error.status === 401);
    assert.throws(() => verifyMediaWebhook(body, String(Number(timestamp) - 7201), signature), error => error.status === 401);
    const foreign = JSON.stringify({public_id: `unrelated-customer/${jobId}`});
    const signedForeign = createHash('sha1').update(foreign + timestamp + 'test-only').digest('hex');
    assert.throws(() => verifyMediaWebhook(foreign, timestamp, signedForeign), error => error.status === 400);
  } finally {
    for (const [name, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});

test('actual reconciliation authorization fails closed before reading private storage', async () => {
  const {authorizedReconciler} = await import('../src/lib/media/reconcile.ts');
  const secret = 'independent-qa-secret-00000000000000000000';
  assert.equal(authorizedReconciler(new Request('https://site.example/api/media/reconcile'), secret), false);
  assert.equal(authorizedReconciler(new Request('https://site.example/api/media/reconcile', {
    headers: {Authorization: `Bearer ${secret.slice(0, -1)}X`},
  }), secret), false);
  assert.equal(authorizedReconciler(new Request('https://site.example/api/media/reconcile', {
    headers: {Authorization: `Bearer ${secret}`},
  }), 'short'), false);
  assert.equal(authorizedReconciler(new Request('https://site.example/api/media/reconcile', {
    headers: {Authorization: `Bearer ${secret}`},
  }), secret), true);
  const {POST} = await import('../src/app/api/media/reconcile/route.ts');
  const response = await POST(new Request('https://site.example/api/media/reconcile', {method: 'POST'}));
  assert.equal(response.status, 401);
});
