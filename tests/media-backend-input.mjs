import assert from 'node:assert/strict';
import test from 'node:test';
import {MediaJobs, MediaError, MediaConflict, validateUpload, POLL_MS} from '../src/lib/media/engine.ts';

const image = {kind: 'image', purpose: 'project', fileName: 'منظر.png', bytes: 15, contentType: 'image/png'};
test('invalid input fails before quota calls, job writes or upload authorization', async () => {
  let external = 0;
  const jobs = new MediaJobs({read: async () => null, write: async () => {external++; return 'x';}}, {
    assertQuota: async () => {external++;}, authorize: () => {external++;}, specifications: () => [],
  });
  for (const raw of [null, [], {...image, bytes: '15'}, {...image, bytes: Infinity}, {...image, fileName: '../x.png'}, {...image, contentType: 'image/svg+xml'}, {...image, kind: 'video', purpose: 'project'}]) {
    await assert.rejects(jobs.create('owner', raw), error => error instanceof MediaError && error.status === 400);
  }
  assert.equal(external, 0);
});
test('only intended inputs survive normalization; callers cannot choose provider identity or destination', () => {
  assert.deepEqual(validateUpload({...image, publicId: 'foreign/asset', accountId: 'another', folder: '../public', videoUrl: 'http://127.0.0.1/'}), image);
});
test('overlapping completion cannot duplicate active provider operations', async () => {
  const records = new Map(); let revision = 0; let inspected = 0; let release; let entered;
  const enteredPromise = new Promise(resolve => {entered = resolve;});
  const store = {
    async read(id) {return records.has(id) ? structuredClone(records.get(id)) : null;},
    async write(job, expected) {
      const previous = records.get(job.id);
      if ((previous?.etag ?? null) !== expected) throw new MediaConflict();
      const etag = String(++revision); records.set(job.id, {job: structuredClone(job), etag}); return etag;
    },
  };
  const processor = {
    async assertQuota() {}, specifications() {return [{id:'image',role:'image',format:'webp',transformation:'w_480',maxWidth:480}];},
    authorize() {return {url:'https://api.cloudinary.com/upload',fields:{}};},
    async inspect() {inspected++; entered(); await new Promise(resolve => {release = resolve;}); return null;},
  };
  const jobs = new MediaJobs(store, processor, () => 1000);
  const created = await jobs.create('owner', image);
  const first = jobs.complete(created.jobId, 'owner'); await enteredPromise;
  assert.equal((await jobs.get(created.jobId, 'owner')).status, 'processing');
  assert.equal(inspected, 1); release(); await first;
});
test('successful direct upload is discovered on resume without a second browser upload', async () => {
  let time = 1000; let etag = '0'; let saved; let copies = 0;
  const store = {
    async read() {return saved ? {job: structuredClone(saved), etag} : null;},
    async write(job, expected) {if ((saved ? etag : null) !== expected) throw new MediaConflict(); saved = structuredClone(job); etag = String(Number(etag)+1); return etag;},
  };
  const source = {version:1,format:'png',bytes:15,width:10,height:10,etag:'digest'};
  const processor = {
    async assertQuota() {}, specifications() {return [{id:'image',role:'image',format:'webp',transformation:'w_480',maxWidth:480}];},
    authorize() {return {url:'https://api.cloudinary.com/upload',fields:{}};},
    async inspect() {return {original:source,variants:[]};},
    async copyOriginal() {copies++; return {key:'original',bytes:15,sha256:'hash'};},
  };
  const jobs = new MediaJobs(store, processor, () => time);
  const created = await jobs.create('owner', image);
  time += POLL_MS;
  const resumed = await jobs.get(created.jobId, 'owner');
  assert.equal(resumed.status, 'processing'); assert.equal(copies, 1);
  assert.equal(saved.originalCopy.key, 'original');
});
test('definite quota rejection can retry preparation but an ambiguous timeout cannot silently resubmit it', async () => {
  for (const code of ['quota', 'preparation_pending']) {
    let time = 1000; let etag = '0'; let saved; let preparations = 0;
    const store = {
      async read() {return saved ? {job: structuredClone(saved), etag} : null;},
      async write(job, expected) {if ((saved ? etag : null) !== expected) throw new MediaConflict(); saved = structuredClone(job); etag = String(Number(etag)+1); return etag;},
    };
    const source = {version:1,format:'png',bytes:15,width:10,height:10,etag:'digest'};
    const processor = {
      async assertQuota() {}, specifications() {return [{id:'image',role:'image',format:'webp',transformation:'w_480',maxWidth:480}];},
      authorize() {return {url:'https://api.cloudinary.com/upload',fields:{}};},
      async inspect() {return {original:source,variants:[]};},
      async copyOriginal() {return {key:'original',bytes:15,sha256:'hash'};},
      async prepare() {preparations++; throw new MediaError(code, code === 'quota' ? 429 : 503, 'safe failure', true);},
    };
    const jobs = new MediaJobs(store, processor, () => time);
    const created = await jobs.create('owner', image);
    await jobs.complete(created.jobId, 'owner'); time += POLL_MS + 1;
    assert.equal((await jobs.get(created.jobId, 'owner')).status, 'failed');
    time += 60_001; await jobs.retry(created.jobId, 'owner');
    assert.equal(preparations, code === 'quota' ? 2 : 1);
  }
});

test('ancillary forms use the shared still-image pipeline without video permission',()=>{
  assert.equal(validateUpload({...image,purpose:'site-image'}).purpose,'site-image');
  assert.throws(()=>validateUpload({...image,purpose:'site-image',kind:'video',contentType:'video/mp4'}),MediaError);
});
