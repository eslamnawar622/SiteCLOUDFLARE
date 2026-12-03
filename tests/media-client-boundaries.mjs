import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const source = readFileSync(new URL('../src/lib/media-upload-client.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, {compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022}}).outputText;
const result = {assetId:'asset1',url:'https://media.example.test/prepared/image.webp',key:'prepared/image.webp',variants:[]};

// Controller boundary harness: executes the actual hook body/effect cleanup and network
// continuations. Browser/React DOM journeys are a separate mandatory manual gate.
function harness() {
  const slots = [];
  const effects = [];
  const listeners = new Set();
  const storage = new Map();
  let index = 0, dirty = false, rendering, disposed = false;
  const auth = {currentUser:{uid:'owner1'}};
  const calls = [];
  let request = async () => ({status:'ready',jobId:'job1',pollAfterMs:2000,result});
  const react = {
    useRef(value) {const position=index++; if (!slots[position]) slots[position]={current:value}; return slots[position];},
    useState(value) {
      const position=index++;
      if (!(position in slots)) slots[position]=typeof value==='function'?value():value;
      return [slots[position],next=>{const previous=slots[position]; slots[position]=typeof next==='function'?next(previous):next; if(!Object.is(previous,slots[position]))dirty=true;}];
    },
    useEffect(effect,deps) {
      const position=index++, previous=slots[position];
      if (!previous || !deps || deps.some((value,i)=>!Object.is(value,previous.deps?.[i]))) {
        effects.push(()=>{previous?.cleanup?.(); const cleanup=effect(); slots[position]={deps,cleanup};});
      }
    },
  };
  class XHR {
    status=200; upload={}; open() {}
    send() {queueMicrotask(()=>this.onload?.());}
    abort() {this.onabort?.();}
  }
  const module = {exports:{}};
  const context = vm.createContext({module,exports:module.exports,require:name=>{
    if(name==='react')return react;
    if(name==='firebase/auth')return {getAuth:()=>auth,onAuthStateChanged:(_,callback)=>{listeners.add(callback); callback(auth.currentUser); return ()=>listeners.delete(callback);}};
    if(name==='@/lib/firebase')return {app:{}};
    if(name==='@/lib/media/limits.mjs')return require('../src/lib/media/limits.mjs');
    if(name==='@/lib/admin-auth-client')return {adminFetch:async(url,init)=>{calls.push({url,init}); const value=await request(url,init); return new Response(JSON.stringify(value),{status:200});}};
    throw new Error(`Unexpected import ${name}`);
  },localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)},
  DOMException,URL,FormData,File,Date,TextEncoder,AbortController,XMLHttpRequest:XHR,
  window:{location:{origin:'http://localhost:3140'}},setTimeout,clearTimeout,queueMicrotask});
  vm.runInContext(compiled,context);
  const api=module.exports;
  function render() {
    if(disposed)return;
    let passes=0;
    do {
      if(++passes>25)throw new Error('Hook failed to settle');
      dirty=false;index=0;rendering?.();
      while(effects.length)effects.shift()();
    }while(dirty);
  }
  return {api,storage,calls,auth,
    mount(callback){rendering=callback;render();},flush:render,
    setRequest(callback){request=callback;},
    changeUser(uid){auth.currentUser=uid?{uid}:null;for(const callback of listeners)callback(auth.currentUser);render();},
    unmount(){disposed=true;for(const slot of slots)slot?.cleanup?.();},
  };
}

function seedJob(h, uploaded=false, scope='test') {
  h.storage.set(`axis-media-upload:v1:owner1:${scope}`,JSON.stringify({jobId:'job1',fileName:'photo.jpg',uploaded,purpose:'project'}));
}

test('response lost after upload: resume inspects same job and applies ready result without creating or encoding again',async()=>{
  const h=harness();seedJob(h,false);let uploader,applied=0;
  h.mount(()=>{uploader=h.api.useMediaUploader('test','project',()=>applied++);});
  assert.equal(uploader.state.stage,'paused');
  const ready=await uploader.resume();h.flush();
  assert.equal(ready.assetId,'asset1');assert.equal(applied,1);
  assert.deepEqual(h.calls.map(call=>call.url),['/api/media/jobs/job1']);
  assert.ok(h.calls.every(call=>!call.init.method));
  assert.equal(JSON.parse(h.storage.get('axis-media-upload:v1:owner1:test')).uploaded,true);
});

test('an actually missing provider upload remains recoverable on same job and asks for file without creating another job',async()=>{
  const h=harness();seedJob(h,false);h.setRequest(async()=>({status:'uploaded',jobId:'job1'}));let uploader;
  h.mount(()=>{uploader=h.api.useMediaUploader('test','project');});
  assert.equal(await uploader.resume(),null);h.flush();assert.equal(uploader.state.stage,'needs-file');
  assert.equal(h.calls.length,1);assert.equal(h.calls[0].url,'/api/media/jobs/job1');
});

test('repeated ready polling never applies the same ready media twice',async()=>{
  const h=harness();seedJob(h,true);let uploader,applied=0;
  h.mount(()=>{uploader=h.api.useMediaUploader('test','project',()=>applied++);});
  await uploader.resume();h.flush();await uploader.resume();h.flush();assert.equal(applied,1);
  assert.ok(h.calls.every(call=>call.url==='/api/media/jobs/job1'&&!call.init.method));
});

for(const boundary of ['owner','scope','unmount'])test(`late ready response after ${boundary} departure cannot apply media`,async()=>{
  const h=harness();seedJob(h,true);let release;h.setRequest(()=>new Promise(resolve=>{release=resolve;}));
  let uploader,applied=0,scope='test';h.mount(()=>{uploader=h.api.useMediaUploader(scope,'project',()=>applied++);});
  const pending=uploader.resume();await Promise.resolve();
  if(boundary==='owner')h.changeUser('owner2');
  if(boundary==='scope'){scope='different-editor';h.flush();}
  if(boundary==='unmount')h.unmount();
  release({status:'ready',jobId:'job1',result});assert.equal(await pending,null);assert.equal(applied,0);
});

test('fresh upload persists identifiers only, never signed fields or authorization',async()=>{
  const h=harness();let uploader;
  h.setRequest(async(url)=>url==='/api/media/uploads'?{jobId:'job1',upload:{url:'https://api.cloudinary.com/v1_1/example/image/upload',fields:{signature:'secret-signature',timestamp:'123',api_key:'provider-key'}}}:{status:'ready',jobId:'job1',result});
  h.mount(()=>{uploader=h.api.useMediaUploader('test','project');});
  await uploader.upload(new File(['image'],'image.jpg',{type:'image/jpeg'}));h.flush();
  const saved=h.storage.get('axis-media-upload:v1:owner1:test');assert.ok(saved);assert.ok(!saved.includes('secret-signature'));assert.ok(!saved.includes('provider-key'));assert.ok(!saved.includes('Authorization'));
});

test('normal retry omits reprepare; only explicit confirmed retry includes it',async()=>{
  const h=harness();seedJob(h,true);let uploader;
  h.setRequest(async()=>({status:'failed',jobId:'job1',retryable:false,requiresPreparationConfirmation:true,error:'confirmation required'}));
  h.mount(()=>{uploader=h.api.useMediaUploader('test','project');});
  await uploader.retry();h.flush();await uploader.retry(true);h.flush();
  const posts=h.calls.filter(call=>call.url.endsWith('/retry'));
  assert.deepEqual(posts.map(call=>JSON.parse(call.init.body)),[{}, {restartPreparation:true}]);
});

test('initial and acknowledged saved form states are not persisted as dirty drafts',()=>{
  const h=harness();let value={title:'saved',expectedBase:{revision:1}},draft;
  h.mount(()=>{draft=h.api.useMediaDraft('editor',value,()=>{});});assert.equal(h.storage.size,0);
  value={...value,title:'edited'};h.flush();assert.equal(h.storage.size,1);
  value={title:'edited',expectedBase:{revision:2}};draft.begin(value);h.flush();assert.equal(h.storage.size,0);assert.equal(draft.dirty,false);
});

test('reload offers a draft choice without restoring until the explicit action',()=>{
  const h=harness();const expectedBase={revision:1};const old={title:'unfinished',expectedBase};
  h.storage.set('axis-media-draft:v2:owner1:editor',JSON.stringify(h.api.createDraftEnvelope(old,100)));
  let draft,restored=null;const current={title:'published',expectedBase};
  h.mount(()=>{draft=h.api.useMediaDraft('editor',current,value=>{restored=value;},true,()=>expectedBase);});
  assert.equal(draft.available,true);assert.equal(restored,null);assert.equal(draft.conflict,false);
  draft.restore();assert.equal(restored.title,'unfinished');assert.equal(restored.expectedBase.revision,1);
});

test('a changed remote base blocks draft restoration and leaves current values untouched',()=>{
  const h=harness();h.storage.set('axis-media-draft:v2:owner1:editor',JSON.stringify(h.api.createDraftEnvelope({title:'old',expectedBase:{revision:1}},100)));
  let draft,restored=false;h.mount(()=>{draft=h.api.useMediaDraft('editor',{title:'new',expectedBase:{revision:2}},()=>{restored=true;},true,()=>({revision:2}));});
  assert.equal(draft.conflict,true);draft.restore();assert.equal(restored,false);draft.discard();h.flush();assert.equal(h.storage.size,0);
});

test('date-bearing original bases round-trip and public offer counters do not cause content conflicts',()=>{
  const h=harness();const base={status:'current',title:'offer',startDate:new Date('2026-11-21T15:57:08Z'),stats:{totalViews:1}};
  const decoded=h.api.decodeDraftEnvelope(JSON.stringify(h.api.createDraftEnvelope({expectedBase:base,title:'draft'},100)));
  assert.equal(decoded.value.expectedBase.startDate.toISOString(),base.startDate.toISOString());
  assert.equal(h.api.draftBaseFingerprint(base),h.api.draftBaseFingerprint({...base,stats:{totalViews:99}}));
  assert.equal(h.api.decodeDraftEnvelope(JSON.stringify({title:'unsafe legacy snapshot'})),null);
});

test('draft storage and recovery are isolated across signed-in owners',()=>{
  const h=harness();let draft;h.storage.set('axis-media-draft:v2:owner1:editor',JSON.stringify(h.api.createDraftEnvelope({title:'private owner draft',expectedBase:null},100)));
  h.mount(()=>{draft=h.api.useMediaDraft('editor',{title:'',expectedBase:null},()=>{});});assert.equal(draft.available,true);
  h.changeUser('owner2');assert.equal(draft.available,false);
  assert.ok(h.storage.has('axis-media-draft:v2:owner1:editor'));assert.ok(!h.storage.has('axis-media-draft:v2:owner2:editor'));
});
