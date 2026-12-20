import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

function load(file, modules) {
  const source = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022,
  }});
  const result = {};
  new Function('require','exports','window',outputText)(name => modules[name] ?? {},result,{});
  return result;
}

test('only an authorized POST can invalidate the homepage, regardless of caller input',async()=>{
  const paths=[];
  let denied=new Response(null,{status:401});
  const {POST}=load('app/api/admin/refresh-home/route.ts',{
    'next/cache':{revalidatePath:path=>paths.push(path)},
    '@/lib/admin-auth-server':{requireAdmin:async()=>denied}
  });
  const req=new Request('https://example.test/api/admin/refresh-home?path=/admin',{method:'POST'});
  assert.equal((await POST(req)).status,401);
  assert.deepEqual(paths,[]);
  denied=null;
  assert.equal((await POST(req)).status,204);
  assert.deepEqual(paths,['/']);
});

test('only committed settings refresh the homepage, once even with transaction retries',async()=>{
  const events=[];
  let fail=true;
  const identity=x=>x;
  const refresh=load('lib/refresh-home.ts',{
    '@/lib/admin-auth-client':{adminFetch:async(path,opts)=>{
      events.push([path,opts.method]);return new Response(null,{status:204});
    }},
  });
  const {updateSettings}=load('lib/firestore/settings.ts',{
    '@/lib/refresh-home':refresh,
    '@/lib/content-revision':{sanitizeContent:identity,assertExpectedContent:()=>{}},
    '@/lib/hero-buttons-storage':{encodeHeroButtonsFields:identity,decodeHeroButtonsFields:identity},
    '@/lib/prepared-media-storage':{encodePreparedFields:identity,decodePreparedFields:identity},
    'firebase/firestore':{doc:()=>({}),runTransaction:async(_,cb)=>{
      const tx={get:async()=>({exists:()=>false}),set:()=>{}};
      await cb(tx);
      if(fail) throw Error('conflict');
      const data=await cb(tx);events.push('committed');return data;
    }}
  });
  await assert.rejects(updateSettings({heroTitle:'old'}),/conflict/);
  assert.deepEqual(events,[]);
  fail=false;
  assert.equal((await updateSettings({heroTitle:'new'})).heroTitle,'new');
  assert.deepEqual(events,['committed',['/api/admin/refresh-home','POST']]);
});
