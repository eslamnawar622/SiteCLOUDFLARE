import assert from 'node:assert/strict';
import test from 'node:test';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import worker, { runReconciliation } from '../workers/media-reconcile/index.mjs';

test('scheduled caller never sends a missing or short secret', async () => {
  let calls = 0;
  await assert.rejects(runReconciliation({}, async () => { calls++; }), /missing/);
  await assert.rejects(runReconciliation({ MEDIA_RECONCILE_SECRET: 'short' }, async () => { calls++; }), /missing/);
  assert.equal(calls, 0);
});

test('scheduled caller is bound to the website and does not follow redirects', async () => {
  const secret = 'test-only-scheduler-secret-000000000000';
  let calls = 0;
  const result = await runReconciliation({ MEDIA_RECONCILE_SECRET: secret, TARGET: 'https://foreign.example/' }, async (url, init) => {
    calls++;
    assert.equal(url, 'https://site-cloudflare.vercel.app/api/media/reconcile');
    assert.equal(init.method, 'POST');
    assert.equal(init.redirect, 'manual');
    assert.equal(init.headers.Authorization, `Bearer ${secret}`);
    assert.ok(init.signal instanceof AbortSignal);
    return Response.json({ processed: 2 });
  });
  assert.deepEqual(result, { processed: 2 });
  assert.equal(calls, 1);
});

test('upstream authorization failure remains a failure and is not swallowed', async () => {
  await assert.rejects(runReconciliation({ MEDIA_RECONCILE_SECRET: 'test-only-scheduler-secret-000000000000' },
    async () => new Response(null, { status: 401 })), /401/);
});

test('foreign redirect is rejected after one target request without forwarding the scheduler secret', async () => {
  const secret = 'test-only-scheduler-secret-000000000000';
  let calls = 0;
  await assert.rejects(runReconciliation({MEDIA_RECONCILE_SECRET: secret}, async (url, init) => {
    calls++;
    assert.equal(url, 'https://site-cloudflare.vercel.app/api/media/reconcile');
    assert.equal(init.redirect, 'manual');
    assert.equal(init.headers.Authorization, `Bearer ${secret}`);
    return new Response(null, {status: 302, headers: {Location: 'https://foreign.example/collect'}});
  }), /302/);
  assert.equal(calls, 1);
});

test('worker exposes no public trigger endpoint', async () => {
  const response = await worker.fetch(new Request('https://example.com/'));
  assert.equal(response.status, 404);
});

test('real workerd reproduces pre-flag rejection then verifies manual success and foreign redirect blocking', {skip: !process.env.MEDIA_MINIFLARE_MODULE}, async () => {
  // Opt-in diagnostic: root supplies an existing cached package and runs this
  // through media-safe-run. No dependency installation or real external fetch.
  const require = createRequire(import.meta.url);
  const {Miniflare, convertV4MiniflareOptions} = require(process.env.MEDIA_MINIFLARE_MODULE);
  const source = readFileSync(new URL('../workers/media-reconcile/index.mjs', import.meta.url), 'utf8');
  const config = readFileSync(new URL('../workers/media-reconcile/wrangler.toml', import.meta.url), 'utf8');
  const date = /^compatibility_date\s*=\s*"([^"]+)"/m.exec(config)?.[1];
  assert.equal(date, '2026-12-03');
  const secret = 'test-only-runtime-secret-000000000000000';
  async function runtime(script, action) {
    let status = 200; const hits = [];
    const wrapped = script.replace('export default {', 'const originalScheduledWorker = {') + `
export default {async fetch() {
  try { return Response.json({result: await runReconciliation({MEDIA_RECONCILE_SECRET:${JSON.stringify(secret)}})}); }
  catch (error) {return Response.json({errorName:error.name,error:error.message});}
}};`;
    const options = {name:'media-scheduler-compatibility',modules:true,compatibilityDate:date,script:wrapped,
      outboundService:async request => {
        hits.push({url:request.url,authorization:request.headers.get('Authorization')});
        return status === 302 ? new Response(null,{status,headers:{Location:'https://foreign.example/collect'}}) : Response.json({processed:2});
      }};
    const instance = new Miniflare(convertV4MiniflareOptions ? convertV4MiniflareOptions(options) : options);
    try {await action({instance,hits,redirect:()=>{status=302;}});} finally {await instance.dispose();}
  }
  const before = source.replace("redirect: 'manual'", "redirect: 'error'");
  assert.notEqual(before,source);
  await runtime(before, async ({instance,hits}) => {
    const result = await (await instance.dispatchFetch('https://scheduler.test/')).json();
    assert.equal(result.errorName,'TypeError');
    assert.equal(hits.length,0,'unsupported error mode fails before any outgoing request');
  });
  await runtime(source, async ({instance,hits,redirect}) => {
    assert.deepEqual(await (await instance.dispatchFetch('https://scheduler.test/')).json(),{result:{processed:2}});
    assert.equal(hits.length,1);
    assert.deepEqual(hits[0],{url:'https://site-cloudflare.vercel.app/api/media/reconcile',authorization:`Bearer ${secret}`});
    hits.length=0; redirect();
    const result = await (await instance.dispatchFetch('https://scheduler.test/')).json();
    assert.match(result.error,/302/);
    assert.equal(hits.length,1);
    assert.equal(hits[0].url,'https://site-cloudflare.vercel.app/api/media/reconcile');
  });
});
