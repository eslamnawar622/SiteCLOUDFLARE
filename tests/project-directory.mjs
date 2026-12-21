import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
function load(path,imports={}) {
  const code=ts.transpileModule(readFileSync('src/'+path+'.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const out={};
  new Function('exports','require',code)(out,k=>imports[k]);
  return out;
}
const media=load("lib/portfolio-media");
const directory=load('lib/project-directory',{'./site-seo':load('lib/site-seo')});
const sample={id:'one',title:'شقة جدة',type:'تصميم داخلي',slug:'jeddah',gallery:['a','b','c'],mainImage:'b'};
test('gallery assignments survive changes in order and a different cover',()=>{
  const saved={category:'سكني',labels:{a:'مجلس',b:'مجلس',c:'مطبخ'}};
  const original=directory.fromCMS(sample);
  assert.deepEqual(directory.rooms(original),[]);
  const changed=directory.arrange(directory.fromCMS({...sample,mainImage:'c',gallery:['c','a','d']}),saved);
  assert.deepEqual(directory.rooms(changed),[{name:'مطبخ',images:['c']},{name:'مجلس',images:['a']},{name:'صور أخرى',images:['d']}]);
  assert.equal(directory.roomPath(changed,'غرفة نوم'),'/projects/jeddah/rooms/'+encodeURIComponent('غرفة نوم'));
  assert.equal(directory.groupsOf([changed]).length,1);
  assert.equal(directory.classify({type:'تجاري',title:'منتجع'}),'منتجعات');
  assert.equal(directory.classify({type:'سكني',title:'فيلا'}),'فلل وقصور');
});
test('every imported image has both public variants and a unique room within the project',()=>{
  const projects=JSON.parse(readFileSync('src/lib/project-photos.json','utf8'));
  assert.equal(new Set(projects.map(p=>p.slug)).size,projects.length);
  for(const project of projects){
    const ids=new Set();
    assert.ok(directory.validLabel(project.category));
    for(const room of project.rooms){
      assert.ok(directory.validLabel(room.name),room.name);
      assert.ok(room.photos.length);
      for(const key of room.photos){
        assert.match(key,/^[a-f0-9]{20}$/);
        assert.ok(!ids.has(key));ids.add(key);
        const url=media.portfolioPhoto(key);
        assert.equal(url,'https://media.axisdesigns-studio.com/portfolio/'+key+'.webp');
        assert.equal(media.portfolioThumbnail(url),url.replace('.webp','-sm.webp'));
        assert.equal(media.portfolioThumbnail(url+'?signature=abc'),null);
      }
    }
  }
});
test('one-room galleries avoid a second URL and CMS slugs retain ownership',async()=>{
  const single={...sample,labels:{a:'المجلس',b:'المجلس',c:'المجلس'}};
  assert.deepEqual(directory.rooms(single),[]);
  const portfolio=load('lib/project-portfolio',{
    react:{cache:fn=>fn},
    './project-directory':directory, './portfolio-media':media,
    './project-photos.json':{default:[{...sample,category:'سكني',rooms:[{name:'المجلس',photos:['0123456789abcdef0123']}]}]},
    './firestore/projects':{getAllProjects:async()=>[sample],getProjectBySlug:async()=>sample},
  });
  const list=await portfolio.portfolioList();
  assert.equal(list.length,1);
  assert.equal(list[0].id,sample.id);
  assert.equal((await portfolio.portfolioDetail(sample.slug)).original,sample);
});
