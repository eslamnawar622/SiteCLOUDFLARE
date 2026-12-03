import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import ts from 'typescript';

registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('.') && context.parentURL?.startsWith('file:')) {
      const candidate = resolve(dirname(fileURLToPath(context.parentURL)), specifier);
      if (!existsSync(candidate) && existsSync(`${candidate}.ts`)) return {url: pathToFileURL(`${candidate}.ts`).href, shortCircuit: true};
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.startsWith('file:') && url.endsWith('.ts')) return {
      format: 'module', shortCircuit: true,
      source: ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {compilerOptions: {module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022}}).outputText,
    };
    return next(url, context);
  },
});

const {v2: cloudinary} = await import('cloudinary');
const {CloudinaryR2Processor, validateOriginal} = await import('../src/lib/media/processor.ts');
const job = {
  providerPublicId: 'axis-site/pipeline-v1/abacc845-4090-403c-85a6-ee3c2a355610',
  input: {kind: 'video', purpose: 'hero', bytes: 3027676, contentType: 'video/mp4', fileName: 'fixture.mp4'}, specs: [],
};
// Actual Admin API shape from the isolated video fixture: etag and duration
// are omitted by default. media_metadata:true requests decoded video details.
const resource = {
  asset_id: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa', version: 1796307943,
  public_id: job.providerPublicId, bytes: 3027676, width: 720, height: 1280,
  format: 'mp4', type: 'authenticated', resource_type: 'video', derived: [],
};

test('actual video inspection requests optional decoded metadata and accepts asset identity without etag', async () => {
  const names = ['NEXT_PUBLIC_CLOUDINARY_HERO_CLOUD_NAME', 'CLOUDINARY_HERO_API_KEY', 'CLOUDINARY_HERO_API_SECRET'];
  const saved = Object.fromEntries(names.map(name => [name, process.env[name]]));
  for (const name of names) process.env[name] = 'test-only';
  const previous = cloudinary.api.resource;
  let calls = 0;
  try {
    cloudinary.api.resource = async (publicId, options) => {
      calls++; assert.equal(publicId, job.providerPublicId);
      assert.equal(options.media_metadata, true);
      return {...resource, ...(options.media_metadata ? {duration: 15.583333, frame_rate: 24} : {})};
    };
    const processor = new CloudinaryR2Processor({}, 'private', 'public', 'https://media.example.com');
    const inspected = await processor.inspect(job);
    assert.equal(inspected.original.duration, 15.583333);
    assert.equal(inspected.original.identity, `asset:${resource.asset_id}:v${resource.version}`);
    assert.equal(inspected.original.etag, undefined);
    assert.equal(calls, 1);
  } finally {
    cloudinary.api.resource = previous;
    for (const [name, value] of Object.entries(saved)) {if (value === undefined) delete process.env[name]; else process.env[name] = value;}
  }
});

test('missing decoded duration is retryable metadata failure while actual excessive duration is terminal policy rejection', () => {
  assert.throws(() => validateOriginal(job, resource), error => error.code === 'provider_metadata' && error.status === 503 && error.retryable === true);
  assert.throws(() => validateOriginal(job, {...resource, duration: 181}), error => error.code === 'duration' && error.status === 400 && error.retryable === false);
  assert.equal(validateOriginal(job, {...resource, duration: 15.583333}).duration, 15.583333);
});
