import assert from 'node:assert/strict';
import test, {after} from 'node:test';
import {registerHooks} from 'node:module';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import ts from 'typescript';

registerHooks({load(url, context, next) {
  if (url.startsWith('file:') && url.endsWith('.ts')) return {format:'module', shortCircuit:true, source:ts.transpileModule(readFileSync(fileURLToPath(url),'utf8'), {compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText};
  return next(url, context);
}});
const originalBase = process.env.NEXT_PUBLIC_MEDIA_BASE_URL;
process.env.NEXT_PUBLIC_MEDIA_BASE_URL = 'https://media.example.com';
after(() => {if (originalBase === undefined) delete process.env.NEXT_PUBLIC_MEDIA_BASE_URL; else process.env.NEXT_PUBLIC_MEDIA_BASE_URL = originalBase;});
const {encodePreparedFields, decodePreparedFields, readGalleryMedia, readPreparedMedia, parsePreparedMedia, PREPARED_MEDIA_TOTAL_BYTES} = await import('../src/lib/prepared-media-storage.ts');
const {assertExpectedContent} = await import('../src/lib/content-revision.ts');
const base = 'https://media.example.com';
function media(number = 1) {
  const assetId = `00000000-0000-4000-8000-${String(number).padStart(12,'0')}`;
  const variant = (role, file, format) => ({role,format,key:`media/v1/${assetId}/${file}`,url:`${base}/media/v1/${assetId}/${file}`,width:480,height:360,bytes:1000,sha256:'a'.repeat(64)});
  const image = variant('image','image-480.webp','webp');
  return {assetId,url:image.url,key:image.key,variants:[image,variant('fallback','fallback.jpg','jpg')]};
}

test('gallery wire format contains bounded strings only and preserves every prepared position and caller draft', () => {
  const input = {gallery:['legacy-a',media(2).url,'legacy-b',media(1).url],galleryMedia:[media(2),media(1)]};
  const before = structuredClone(input);
  const written = encodePreparedFields(input,['galleryMedia']);
  assert.equal(Object.hasOwn(written,'galleryMedia'),false);
  assert.ok(written.galleryMediaJson.every(value=>typeof value==='string'));
  assert.deepEqual(readGalleryMedia(written),input.galleryMedia);
  assert.deepEqual(written.gallery,input.gallery);
  assert.deepEqual(input,before);
});
test('all twenty maximum gallery slots roundtrip without introducing undefined/null or reordering', () => {
  const galleryMedia = Array.from({length:20},(_,index)=>media(index+1));
  const encoded = encodePreparedFields({galleryMedia},['galleryMedia']);
  assert.equal(encoded.galleryMediaJson.length,20);
  assert.deepEqual(readGalleryMedia(encoded),galleryMedia);
  assert.throws(()=>encodePreparedFields({galleryMedia:[...galleryMedia,media(21)]},['galleryMedia']));
  assert.deepEqual(readGalleryMedia({galleryMediaJson:[...encoded.galleryMediaJson,JSON.stringify(media(21))]}),[]);
});
test('invalid serialized metadata overrides old nested media safely, retaining legacy display URLs', () => {
  const old = {mainImage:'https://legacy.example/cover.jpg',gallery:['legacy-a','legacy-b'],galleryMedia:[media(1),media(2)],galleryMediaJson:[JSON.stringify(media(1)),'{broken']};
  const decoded = decodePreparedFields(old,['galleryMedia']);
  assert.deepEqual(decoded.galleryMedia,[]);
  assert.deepEqual(decoded.gallery,old.gallery);
  assert.equal(decoded.mainImage,old.mainImage);
  assert.equal(Object.hasOwn(decoded,'galleryMediaJson'),false);
  assert.deepEqual(readGalleryMedia({galleryMedia:[media(1),null,media(2)]}),[],'reject whole array rather than shifting later prepared positions');
});
test('legacy arrays and single manifests remain readable when serialized fields are absent', () => {
  assert.deepEqual(readGalleryMedia({galleryMedia:[media(2),media(1)]}),[media(2),media(1)]);
  assert.deepEqual(readPreparedMedia({logoMedia:media(1)},'logoMedia'),media(1));
  assert.equal(readPreparedMedia({logoMedia:media(1),logoMediaJson:'null'},'logoMedia'),null);
  assert.equal(readPreparedMedia({logoMedia:media(1),logoMediaJson:'bad'},'logoMedia'),null);
});
test('settings merge returns a decoded baseline compatible with the next compare-and-save', () => {
  const loadedWire = {whatsappNumber:'201000000000',logoUrl:media(1).url,...encodePreparedFields({logoMedia:media(1)},['logoMedia'])};
  const loaded = decodePreparedFields(loadedWire,['logoMedia','heroDesktopMedia','heroMobileMedia']);
  assert.doesNotThrow(()=>assertExpectedContent(decodePreparedFields(loadedWire,['logoMedia','heroDesktopMedia','heroMobileMedia']),loaded));
  const update = encodePreparedFields({logoMedia:media(2),logoUrl:media(2).url},['logoMedia']);
  const returned = decodePreparedFields({...loadedWire,...update},['logoMedia','heroDesktopMedia','heroMobileMedia']);
  assert.equal(Object.hasOwn(returned,'logoMediaJson'),false);
  assert.deepEqual(returned.logoMedia,media(2));
  assert.doesNotThrow(()=>assertExpectedContent(decodePreparedFields({...loadedWire,...update},['logoMedia','heroDesktopMedia','heroMobileMedia']),returned));
  assert.throws(()=>assertExpectedContent(decodePreparedFields({...loadedWire,...update},['logoMedia','heroDesktopMedia','heroMobileMedia']),loaded));
});
test('foreign hosts, private keys, mismatched job paths and malformed variants fail closed before use or new writes', () => {
  const mutations = [
    value=>{value.url='https://evil.example.com/file';},
    value=>{value.variants[0].url+='?token=private';},
    value=>{value.variants[0].key='originals/v1/private/source.jpg';},
    value=>{value.variants[0].key=value.variants[0].key.replace(value.assetId,media(2).assetId);},
    value=>{value.variants[0].width=-1;},
    value=>{value.variants[0].height=NaN;},
    value=>{value.variants[0].bytes=100000001;},
    value=>{value.variants[0].role='executable';},
    value=>{value.variants[0].format='html';},
    value=>{value.variants[0].sha256='not-a-hash';},
    value=>{value.variants.push(...Array.from({length:5},()=>structuredClone(value.variants[0])));},
    value=>{value.unknown='unexpected';},
  ];
  for (const mutate of mutations) {
    const invalid=media(1);mutate(invalid);
    assert.equal(parsePreparedMedia(invalid),null);
    assert.throws(()=>encodePreparedFields({logoMedia:invalid},['logoMedia']));
  }
});
test('opaque serialized strings have both per-item and aggregate read bounds', () => {
  const text=JSON.stringify(media(1));
  const padded=' '.repeat(11500-text.length)+text;
  assert.ok(padded.length<=12000);
  assert.ok(new TextEncoder().encode(padded.repeat(20)).byteLength>PREPARED_MEDIA_TOTAL_BYTES);
  assert.deepEqual(readGalleryMedia({galleryMediaJson:Array.from({length:20},()=>padded)}),[]);
  assert.equal(readPreparedMedia({logoMediaJson:' '.repeat(12001)},'logoMedia'),null);
});
test('clear metadata is explicit while absent and undefined patch fields preserve prior storage', () => {
  assert.deepEqual(encodePreparedFields({logoMedia:null},['logoMedia']),{logoMediaJson:'null'});
  assert.deepEqual(encodePreparedFields({galleryMedia:[]},['galleryMedia']),{galleryMediaJson:[]});
  assert.deepEqual(encodePreparedFields({logoMedia:undefined,whatsappNumber:'retained'},['logoMedia']),{whatsappNumber:'retained'});
  assert.throws(()=>encodePreparedFields({galleryMedia:[media(1),undefined,media(2)]},['galleryMedia']));
});
