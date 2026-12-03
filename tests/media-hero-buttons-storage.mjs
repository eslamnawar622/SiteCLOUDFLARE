import assert from 'node:assert/strict';
import test from 'node:test';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';

registerHooks({load(url, context, next) {
  if (url.startsWith('file:') && url.endsWith('.ts')) return {format:'module',shortCircuit:true,source:ts.transpileModule(readFileSync(fileURLToPath(url),'utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText};
  return next(url,context);
}});
const {safeHeroLink,readHeroButtons,encodeHeroButtonsFields,decodeHeroButtonsFields,parseHeroButtons} = await import('../src/lib/hero-buttons-storage.ts');
const {assertExpectedContent} = await import('../src/lib/content-revision.ts');
function button(index = 1) { return {id:`btn-${index}`,text:`زر ${index}`,link:index%2 ? '/projects':'/#offers',linkType:index%2 ? '/projects':'/#offers',style:index%2 ? 'primary':'secondary'}; }

test('eight hero buttons roundtrip in one bounded string with unchanged in-memory order and shape', () => {
  const heroButtons = Array.from({length:8},(_,index)=>button(index+1));
  const draft = {heroTitle:'Original',heroButtons};
  const before = structuredClone(draft);
  const wire = encodeHeroButtonsFields(draft);
  assert.equal(typeof wire.heroButtonsJson,'string');
  assert.equal(Object.hasOwn(wire,'heroButtons'),false);
  assert.deepEqual(readHeroButtons(wire),heroButtons);
  assert.deepEqual(decodeHeroButtonsFields(wire),draft);
  assert.deepEqual(draft,before);
});
test('valid legacy buttons remain readable only while serialized field is absent', () => {
  assert.deepEqual(readHeroButtons({heroButtons:[button(1),button(2)]}),[button(1),button(2)]);
  assert.deepEqual(readHeroButtons({heroButtons:[button(1)],heroButtonsJson:JSON.stringify([button(2)])}),[button(2)]);
  assert.deepEqual(readHeroButtons({heroButtons:[button(1)],heroButtonsJson:'malformed'}),[]);
  assert.deepEqual(readHeroButtons({heroButtons:[button(1)],heroButtonsJson:'null'}),[]);
  assert.equal(readHeroButtons({}),undefined);
});
test('unsafe links are rejected from both serialized and legacy presentation metadata', () => {
  for (const link of ['javascript:alert(1)','data:text/html,x','//evil.example','/%2Fevil.example',' /projects','https:\\evil.example','/\\evil.example','https://example.com/%5cnext','https://example.com/%0anext','https://user:secret@example.com/','https://example.com/\nnext']) {
    assert.equal(safeHeroLink(link),false,link);
    const bad = {...button(1),link};
    assert.deepEqual(readHeroButtons({heroButtons:[button(1),bad,button(2)]}),[]);
    assert.deepEqual(readHeroButtons({heroButtonsJson:JSON.stringify([bad])}),[]);
    assert.throws(()=>encodeHeroButtonsFields({heroButtons:[bad]}));
  }
});
test('existing internal destinations and standard contact/custom links remain supported', () => {
  for (const link of ['/','/projects','/products','/#consultation','/#offers','/#clients','#offers','https://wa.me/201000000000','http://example.com/path','mailto:info@example.com','tel:+201000000000','tel:+20 (10) 000-0000;ext=2']) assert.equal(safeHeroLink(link),true,link);
});
test('strict shape and per-field limits reject malformed entries without dropping their positions', () => {
  for (const bad of [{...button(1),extra:'bad'},{...button(1),id:'a'.repeat(129)},{...button(1),text:'a'.repeat(241)},{...button(1),linkType:'a'.repeat(81)},{...button(1),style:'custom'},null]) {
    assert.equal(parseHeroButtons([button(1),bad,button(2)]),null);
    assert.throws(()=>encodeHeroButtonsFields({heroButtons:[bad]}));
  }
  const buttons=Array.from({length:9},(_,index)=>button(index+1));
  assert.equal(parseHeroButtons(buttons),null);
  assert.deepEqual(readHeroButtons({heroButtonsJson:' '.repeat(30001)}),[]);
});
test('explicit empty array clears buttons, undefined patch preserves the existing wire field', () => {
  assert.deepEqual(encodeHeroButtonsFields({heroButtons:[]}),{heroButtonsJson:'[]'});
  assert.deepEqual(encodeHeroButtonsFields({heroButtons:undefined,heroTitle:'Keep'}),{heroTitle:'Keep'});
  assert.throws(()=>encodeHeroButtonsFields({heroButtons:null}));
});
test('expected and returned settings baselines stay decoded across serialized updates', () => {
  const originalWire={heroTitle:'Before',heroButtons:[button(1)]};
  const expected=decodeHeroButtonsFields(originalWire);
  const patch=encodeHeroButtonsFields({heroTitle:'After',heroButtons:[button(2)]});
  const rawUpdated={...originalWire,...patch};
  const returned=decodeHeroButtonsFields(rawUpdated);
  assert.equal(Object.hasOwn(returned,'heroButtonsJson'),false);
  assert.doesNotThrow(()=>assertExpectedContent(decodeHeroButtonsFields(rawUpdated),returned));
  assert.throws(()=>assertExpectedContent(decodeHeroButtonsFields(rawUpdated),expected));
  assert.deepEqual(rawUpdated.heroButtons,[button(1)],'legacy nested field remains unchanged in merged storage');
  assert.deepEqual(returned.heroButtons,[button(2)]);
});
