import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import vm from 'node:vm';
const require=createRequire(import.meta.url),ts=require('typescript');
const source=readFileSync(new URL('../src/lib/catalog-page.ts',import.meta.url),'utf8');
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports,TextEncoder,DOMException});
const {buildCatalogPage,mergeCatalogItems,validateCatalogCursor,assertCatalogRequestActive}=module.exports;
const document=(id,nanoseconds=0)=>({item:{id},cursor:{id,seconds:1795276628,nanoseconds}});
test('lookahead preserves the 25th item for the next page rather than skipping it',()=>{
  const docs=Array.from({length:25},(_,i)=>document(`item${i}`));const page=buildCatalogPage(docs);
  assert.equal(page.items.length,24);assert.equal(page.cursor.id,'item23');assert.equal(page.hasMore,true);
  const final=buildCatalogPage(docs.slice(24));assert.equal(final.items[0].id,'item24');assert.equal(final.hasMore,false);
});
test('an exact-size final page and an empty final page both terminate correctly',()=>{
  assert.equal(buildCatalogPage(Array.from({length:24},(_,i)=>document(`item${i}`))).hasMore,false);
  const empty=buildCatalogPage([]);assert.equal(empty.items.length,0);assert.equal(empty.cursor,null);assert.equal(empty.hasMore,false);
});
test('cursor retains nanoseconds even when two timestamps share a JavaScript millisecond',()=>{
  const page=buildCatalogPage([document('z',999),document('a',1)],2);assert.equal(page.cursor.nanoseconds,1);assert.equal(page.cursor.id,'a');
});
test('overlapping pages preserve visible order and append each new id only once',()=>{
  const merged=mergeCatalogItems([{id:'a',title:'visible'},{id:'b'}],[{id:'b'},{id:'c'},{id:'c'}]);
  assert.equal(JSON.stringify(merged),JSON.stringify([{id:'a',title:'visible'},{id:'b'},{id:'c'}]));
});
test('invalid and cross-path cursor ids fail before a network query can start',()=>{
  for(const cursor of [{seconds:1,nanoseconds:1e9,id:'a'},{seconds:1.5,nanoseconds:0,id:'a'},{seconds:1,nanoseconds:0,id:'a/b'}])assert.throws(()=>validateCatalogCursor(cursor));
});
test('a departed request fails the shared active fence',()=>{
  const controller=new AbortController();controller.abort();assert.throws(()=>assertCatalogRequestActive(controller.signal),{name:'AbortError'});
});
