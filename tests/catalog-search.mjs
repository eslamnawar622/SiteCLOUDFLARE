import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

function load(file, modules = {}) {
  const source = readFileSync(new URL('../src/' + file, import.meta.url), 'utf8');
  const { outputText } = ts.transpileModule(source, {compilerOptions: {
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX,
  }});
  const result = {};
  new Function('require','exports',outputText)(name => modules[name], result);
  return result;
}

const delivery = load('lib/image-delivery.ts', {
  './legacy-images.json': {default:JSON.parse(readFileSync('src/lib/legacy-images.json','utf8'))},
  './optimized-media':load('lib/optimized-media.ts'),
});
const seo = load('lib/site-seo.ts', {'./image-delivery': delivery});
const { galleryDescriptions } = load('lib/gallery-descriptions.ts');
const recliner = load('lib/recliner.ts');
const { default: render } = load('components/shared/CatalogSchema.tsx', {
  '@/lib/recliner': recliner, '@/lib/site-seo': seo, 'react/jsx-runtime': { jsx: (_, props) => props.dangerouslySetInnerHTML.__html },
});
const base = { slug: 'a b', mainImage: '/photo.jpg', gallery: ['/photo.jpg','https://example.org/p?token=private','data:image/png,foo'] };

test('image URLs are absolute, unique and omit private query parameters', () => {
  assert.deepEqual(seo.catalogImages(base), [seo.siteUrl + '/photo.jpg']);
});

test('product price, breadcrumb and embedded text match catalog data safely', () => {
  const name = 'كرسي </script>';
  const raw = render({item: {...base, price: 2500, name}});
  assert.ok(!raw.includes('<'));
  const [product, crumbs] = JSON.parse(raw)['@graph'];
  assert.equal(product.name, name);
  assert.equal(product.offers.priceCurrency, 'SAR');
  assert.equal(product.offers.price, 2500);
  assert.equal(crumbs.itemListElement.at(-1).item, seo.siteUrl + '/products/a%20b');
});

test('projects have a location and no offer', () => {
  const [project] = JSON.parse(render({item: {...base,title:'فيلا', location:'الرياض'}}))['@graph'];
  assert.equal(project.contentLocation.name,'الرياض');
  assert.equal(project.offers,undefined);
});

test('reviewed descriptions follow assets when reordered and never transfer to replacements', () => {
  const known = 'https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev/null/1783843017877-1.jpg';
  const [first,second] = galleryDescriptions(['new.jpg',known], 'عنوان');
  assert.equal(first,'عنوان');
  assert.match(second,/مجلس/);
  assert.equal(galleryDescriptions([known],'عنوان')[0],second);
});

const { searchPreview, projectSearchTitle } = load('lib/search-preview.ts', {'./site-seo': seo});

test('search titles use the city once and keep other project locations intact', () => {
  assert.equal(projectSearchTitle('تصميم داخلي فيلا', 'السعوديه - الرياض'), 'تصميم داخلي لفيلا في الرياض');
  assert.equal(projectSearchTitle('مجلس في الطائف', 'السعودية - الطائف'), 'مجلس في الطائف');
  assert.equal(projectSearchTitle('مسكن', 'الإسكندرية'), 'مسكن – الإسكندرية');
});

test('share cards use absolute public images, one brand and a matching canonical', () => {
  const meta = searchPreview('/projects', 'Axis Design Studio', 'وصف', '/cover.jpg', 'فيلا');
  assert.equal(meta.title.absolute, 'Axis Design Studio');
  assert.equal(meta.openGraph.url, meta.alternates.canonical);
  assert.equal(meta.openGraph.images[0].url, seo.siteUrl + '/cover.jpg');
  assert.equal(searchPreview('/', 'عمل', 'وصف', 'https://example.org/a?secret=1', '').openGraph.images, undefined);
});

test('each legacy image uses its own responsive set, including metadata without rewriting replacements',()=>{
  const images=JSON.parse(readFileSync('src/lib/legacy-images.json','utf8'));
  assert.ok(Object.keys(images).length>0);
  for(const [original,rows] of Object.entries(images)){
    assert.ok(rows.length);
    const variants=delivery.legacyVariants(original);
    for(const [i,[width,key]] of rows.entries()){
      assert.ok(width>0 && (!i || width>rows[i-1][0]));
      assert.match(key,/^[0-9a-f]{24}$/);
      assert.deepEqual(variants[i],{width,url:'https://media.axisdesigns-studio.com/media/legacy/'+key+'.webp'});
    }
    assert.deepEqual(seo.catalogImages({mainImage:original}),[variants.at(-1).url]);
    assert.equal(delivery.displayImage(original+'?version=2'),original+'?version=2');
    assert.deepEqual(delivery.legacyVariants(original+'.replacement'),[]);
  }
  assert.equal(delivery.displayImage('https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev/media/v1/id/image-480.webp'),'https://media.axisdesigns-studio.com/media/v1/id/image-480.webp');
});

test('only retired product slugs are excluded from public lists and detail',()=>{
  const {isPublishedProduct}=load('lib/product-visibility.ts');
  const slugs=['product-mrh1imdz','product-mrh1zg6a','lazy-boy-recliner','future'];
  assert.deepEqual(slugs.filter(slug=>isPublishedProduct({slug})),slugs.slice(2));
});

test('three recliner offers, all add-on combinations and inquiries use the same SAR prices', () => {
  const [item] = JSON.parse(render({item:{...base,slug:recliner.reclinerSlug,price:1600,name:'كرسي'}}))['@graph'];
  assert.deepEqual(item.offers.map(o=>o.price),[1600,1900,2200]);
  for (const [index,offer] of item.offers.entries()) {
    for (let mask=0; mask<8; mask++) {
      const ids=[0,1,2].filter(i=>mask & (1<<i));
      const result=recliner.quote(1600,index,ids.concat(ids));
      assert.equal(result.total,offer.price+100*ids.length);
      assert.ok(result.message.includes(offer.name) && result.message.includes(String(result.total)));
      assert.ok(result.message.includes('قبل التغليف والشحن'));
      recliner.extras.forEach((label,i)=>assert.equal(result.message.includes(label),ids.includes(i)));
    }
  }
});

test('custom requests are quoted separately and kept in the inquiry only', () => {
  const requested = recliner.quote(1600, 1, [0], '  جيب جانبي & مسند  ');
  assert.equal(requested.total, 2000);
  assert.match(requested.message, /جيب جانبي & مسند/);
  assert.match(requested.message, /للتسعير منفصلًا/);
  assert.equal(recliner.quote(1600, 1, [0], '  ').message, recliner.quote(1600, 1, [0]).message);
  assert.equal(recliner.quote(1600, 0, [], 'س'.repeat(220)).custom.length, 200);
});
