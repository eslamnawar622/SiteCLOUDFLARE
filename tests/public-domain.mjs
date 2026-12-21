import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const { unstable_getResponseFromNextConfig, getRedirectUrl } = require('next/experimental/testing/server');
const source = readFileSync(new URL('../next.config.ts', import.meta.url), 'utf8');
const { outputText } = ts.transpileModule(source, {compilerOptions: {module:ts.ModuleKind.CommonJS, target:ts.ScriptTarget.ES2022}});
const config = {};
new Function('exports', outputText)(config);
const responseFor = url => unstable_getResponseFromNextConfig({url, nextConfig:config.default,headers:{host:new URL(url).host}});

test('production alias preserves public paths and query parameters',async()=>{
  for (const path of ['/', '/projects','/products','/projects/example?ref=abc','/products/item','/services','/saudi-arabia']) {
    const response = await responseFor('https://axis-design-studio.vercel.app'+path);
    assert.equal(response.status,308,path);
    assert.equal(getRedirectUrl(response),'https://www.axisdesigns-studio.com'+path);
  }
});

test('official site, previews, APIs, admin and assets stay on their own origin',async()=>{
  for (const url of ['https://www.axisdesigns-studio.com/', 'https://preview.vercel.app/projects',
    ...['/admin','/api/send-consultation','/_next/image','/media/cover.jpg'].map(path=>'https://axis-design-studio.vercel.app'+path)]) {
    assert.equal(getRedirectUrl(await responseFor(url)),null,url);
  }
});

test('previous public photo and video links redirect to the matching ready R2 object', async()=>{
  for (const path of ['/portfolio/da93ffdd1b47109539f1.webp','/portfolio/da93ffdd1b47109539f1-sm.webp','/media/hero-mobile.36b0bebe3a19.mp4']) {
    const res=await responseFor('https://www.axisdesigns-studio.com'+path);
    assert.equal(res.status,308);
    assert.equal(getRedirectUrl(res),'https://media.axisdesigns-studio.com'+path);
  }
  for(const path of ['/portfolio/example.pdf','/media/v1/private','/portfolio/abc.webp']){
    assert.equal(getRedirectUrl(await responseFor('https://www.axisdesigns-studio.com'+path)),null);
  }
});
