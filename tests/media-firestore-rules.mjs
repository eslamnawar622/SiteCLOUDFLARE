import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, test } from 'node:test';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { collection, doc, getDoc, getDocs, limit, orderBy, query, setDoc, updateDoc, deleteDoc, writeBatch, Timestamp, deleteField, documentId, startAfter } from 'firebase/firestore';

// REAL Firestore emulator boundary tests, never a live project. Root owns the
// protected emulator lifecycle. This file intentionally fails without an emulator.
const projectId = 'demo-axis-owner-media';
const address = process.env.FIRESTORE_EMULATOR_HOST;
if (!address) throw new Error('FIRESTORE_EMULATOR_HOST is required; never run these tests against a live project');
const [host, portString] = address.split(':');
const publicBase = 'https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/';
let environment;
const claims = {email: 'nawareslam330@gmail.com', email_verified: true, firebase: {sign_in_provider: 'google.com'}};
const owner = () => environment.authenticatedContext('owner-uid', claims).firestore();
const anonymous = () => environment.unauthenticatedContext().firestore();
const idFor = n => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
function media(n = 1, video = false) {
  const assetId = idFor(n);
  const specs = video ? [['mobile','mp4'],['desktop','mp4'],['posterDesktop','jpg'],['posterMobile','jpg']]
    : [['image-480','webp'],['image-960','webp'],['image-1600','webp'],['image-2400','webp'],['fallback','jpg']];
  const variants = specs.map(([name,format]) => {const key = `media/v1/${assetId}/${name}.${format}`;return {url:publicBase+key,key,width:480,height:320,format,bytes:2048,role:name.startsWith('image-')?'image':name,sha256:'a'.repeat(64)};});
  const primary = video ? variants[1] : variants[3];
  return {assetId,url:primary.url,key:primary.key,variants,...(video?{posterUrlDesktop:variants[2].url,posterKeyDesktop:variants[2].key,posterUrlMobile:variants[3].url,posterKeyMobile:variants[3].key}:{})};
}
function project(n = 1, count = 1) {
  const manifests = Array.from({length:count},(_,i)=>media(n+i));
  return {slug:`fixture-${n}`,title:'اختبار خاص',location:'Fixture',type:'Interior',year:2026,description:'Example',shortDescription:'Example',mainImage:manifests[0].url,gallery:manifests.map(m=>m.url),galleryKeys:manifests.map(m=>m.key),galleryMediaJson:manifests.map(m=>JSON.stringify(m)),featured:false,badgeText:'',createdAt:Timestamp.now()};
}
function product(n = 1) {
  const {title,location,type,year,badgeText,...common}=project(n);
  void title;void location;void type;void year;void badgeText;
  return {...common,name:'Fixture chair',category:'Furniture',price:3200,imageFit:'cover',imagePositionX:50,imagePositionY:50,imageZoom:1};
}
function offer(n = 1, status = 'archived') {
  const m=media(n,true);
  return {title:'Fixture offer',description:'Owner-only fixture',status,startDate:Timestamp.now(),videoUrl:m.url,videoKey:m.key,videoMediaJson:JSON.stringify(m),posterUrlDesktop:m.posterUrlDesktop,posterKeyDesktop:m.posterKeyDesktop,posterUrlMobile:m.posterUrlMobile,posterKeyMobile:m.posterKeyMobile};
}
function settings() {return {whatsappNumber:'201012840793',updatedAt:Date.now(),heroTitle:'Fixture',heroButtonsJson:JSON.stringify([{id:'projects',text:'Projects',link:'/projects',linkType:'internal',style:'primary'}])};}
async function seed(records) {await environment.withSecurityRulesDisabled(async context=>{for(const[path,data]of Object.entries(records))await setDoc(doc(context.firestore(),path),data);});}
async function publish(db, id, previous = null, revision = 1) {
  const batch=writeBatch(db);
  if(previous)batch.update(doc(db,'offers',previous),{status:'archived',endDate:Timestamp.now()});
  batch.set(doc(db,'offers',id),offer(30,'current'));
  batch.set(doc(db,'settings','currentOfferPublication'),{offerId:id,revision});
  return batch.commit();
}
before(async()=>{environment=await initializeTestEnvironment({projectId,firestore:{host,port:Number(portString),rules:readFileSync(new URL('../firestore.rules',import.meta.url),'utf8')}});});
beforeEach(async()=>{await environment.clearFirestore();});
after(async()=>{await environment?.cleanup();});

test('existing public portfolio queries stay readable; customer/private/pointer reads stay closed',async()=>{
  await seed({'projects/old':project(),'products/old':product(),'offers/old':offer(),'clients/logo':{name:'Public'},'settings/appSettings':settings(),'content/map':{locations:[]},'consultations/private':{phone:'not public'},'settings/currentOfferPublication':{offerId:null,revision:1}});
  const db=anonymous();
  await assertSucceeds(getDocs(query(collection(db,'projects'),orderBy('createdAt','desc'),orderBy(documentId(),'desc'),limit(25))));
  await assertSucceeds(getDocs(query(collection(db,'products'),orderBy('createdAt','desc'),limit(25))));
  await assertSucceeds(getDoc(doc(db,'settings','appSettings')));
  await assertSucceeds(getDoc(doc(db,'content','map')));
  await assertFails(getDoc(doc(db,'settings','currentOfferPublication')));
  await assertFails(getDoc(doc(db,'consultations','private')));
  await assertFails(getDocs(collection(db,'consultations')));
  await assertFails(getDocs(collection(db,'settings')));
});
for(const[name,context]of[
  ['anonymous',()=>environment.unauthenticatedContext()],
  ['wrong email',()=>environment.authenticatedContext('foreign',{...claims,email:'foreign@example.com'})],
  ['unverified email',()=>environment.authenticatedContext('unverified',{...claims,email_verified:false})],
  ['password provider',()=>environment.authenticatedContext('password',{...claims,firebase:{sign_in_provider:'password'}})],
  ['self-appointed admin claim',()=>environment.authenticatedContext('foreign',{...claims,email:'foreign@example.com',admin:true,isAdmin:true})],
])test(`${name} cannot write even a valid catalog document`,async()=>{await assertFails(setDoc(doc(context().firestore(),'projects','attempt'),project()));});

test('verified Google owner can create and update validated project/product content',async()=>{
  const db=owner();const p=project();await assertSucceeds(setDoc(doc(db,'projects','new'),p));await assertSucceeds(updateDoc(doc(db,'projects','new'),{title:'Updated'}));
  await assertSucceeds(setDoc(doc(db,'products','new'),product()));await assertSucceeds(updateDoc(doc(db,'products','new'),{imageZoom:2,imagePositionX:20}));
});
test('valid creates cannot be mutated into invalid schemas, oversized fields, ownership fields or missing required fields',async()=>{
  const db=owner();await setDoc(doc(db,'projects','new'),project());
  for(const patch of[{title:deleteField()},{title:'x'.repeat(241)},{year:'2026'},{role:'admin'},{extraData:'arbitrary'},{gallery:[42]},
    {galleryMediaJson:[42]},{gallery:['https://foreign.example/image.jpg']},{galleryKeys:['../originals/private']},{createdAt:Timestamp.fromMillis(0)}])await assertFails(updateDoc(doc(db,'projects','new'),patch));
  await assertFails(setDoc(doc(db,'products','negative'),{...product(),price:-1}));
  await assertFails(setDoc(doc(db,'products','type'),{...product(),imageZoom:'large'}));
});
test('serialized metadata is bounded and new arbitrary nested media fields are denied',async()=>{
  const db=owner();
  for(const patch of[
    {galleryMedia:[media()]},
    {galleryMediaJson:[media()]},
    {gallery:[project().mainImage+'|'+project().mainImage]},
    {gallery:[42]},
    {galleryMediaJson:[42]},
    {galleryKeys:[media().key+'|'+media().key]},
    {galleryMediaJson:['x'.repeat(12001)]},
    {galleryMediaJson:Array.from({length:21},()=>JSON.stringify(media()))},
  ])await assertFails(setDoc(doc(db,'projects','bad'),{...project(),...patch}));
  // Rules deliberately do not parse JSON; runtime strict decode must reject this.
  await assertSucceeds(setDoc(doc(db,'projects','opaque'),{...project(),galleryMediaJson:['not JSON']}));
  await assertSucceeds(updateDoc(doc(db,'projects','opaque'),{galleryMediaJson:Array.from({length:20},()=> 'x'.repeat(12000)),title:'ع'.repeat(239)+'\n'}));
  await assertFails(updateDoc(doc(db,'projects','opaque'),{title:'ع'.repeat(241)}));
  const p=project();p.gallery=['https://foreign.example/image.jpg'];p.mainImage=p.gallery[0];
  await assertFails(setDoc(doc(db,'projects','foreign'),p));
  const q=project();q.galleryKeys=['originals/private/source.jpg'];
  await assertFails(setDoc(doc(db,'projects','private-key'),q));
});
test('20 newly prepared images fit the declared gallery policy and expression budget',async()=>{
  const db=owner();const p=project(1,20);
  await assertSucceeds(setDoc(doc(db,'projects','twenty'),p));
  await assertSucceeds(setDoc(doc(db,'products','twenty'),{...product(),gallery:p.gallery,galleryKeys:p.galleryKeys,galleryMediaJson:p.galleryMediaJson,mainImage:p.mainImage}));
});
test('41 existing legacy photos survive a title edit and a new prepared image append',async()=>{
  const legacy=project();legacy.gallery=Array.from({length:41},(_,i)=>`${publicBase}null/${i}.jpg`);legacy.galleryKeys=Array.from({length:41},(_,i)=>`null/${i}.jpg`);legacy.mainImage=legacy.gallery[0];delete legacy.galleryMediaJson;
  await seed({'projects/legacy':legacy});const db=owner();await assertSucceeds(updateDoc(doc(db,'projects','legacy'),{title:'Updated old project'}));
  const m=media(99);await assertSucceeds(updateDoc(doc(db,'projects','legacy'),{gallery:[...legacy.gallery,m.url],galleryKeys:[...legacy.galleryKeys,m.key],galleryMediaJson:[JSON.stringify(m)]}));
});
test('unchanged legacy optional data may survive, but cannot be introduced or changed',async()=>{
  const legacy={...project(),galleryMedia:[media()],legacyUnmodeled:'retained'};await seed({'projects/legacy':legacy});const db=owner();
  await assertSucceeds(updateDoc(doc(db,'projects','legacy'),{title:'Keep legacy'}));
  await assertFails(updateDoc(doc(db,'projects','legacy'),{legacyUnmodeled:'changed'}));
  await assertFails(updateDoc(doc(db,'projects','legacy'),{galleryMedia:[media(2)]}));
  await assertSucceeds(updateDoc(doc(db,'projects','legacy'),{galleryMediaJson:[JSON.stringify(media(2))]}));
  await assertFails(setDoc(doc(db,'projects','new'),legacy));
});
test('hard deletion, private leads and unlisted or nested writes stay denied for the owner',async()=>{
  await seed({'projects/old':project(),'products/old':product(),'offers/old':offer()});const db=owner();
  for(const path of['projects/old','products/old','offers/old'])await assertFails(deleteDoc(doc(db,path)));
  for(const path of['consultations/new','users/owner-uid','clients/new','team/new','projects/old/private/new','settings/productInquiry','content/map'])await assertFails(setDoc(doc(db,path),{anything:'denied'}));
});
test('owner app settings and prepared hero/logo media pass while secrets/arbitrary fields remain denied',async(t)=>{
  const db=owner();t.diagnostic('settings phase: minimal create');await assertSucceeds(setDoc(doc(db,'settings','appSettings'),settings()));
  t.diagnostic('settings phase: first hero update');
  const m=media(3,true);await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{heroDesktopMediaJson:JSON.stringify(m),heroDesktopVideoUrl:m.url,heroDesktopVideoKey:m.key,heroDesktopPosterUrl:m.posterUrlDesktop,heroDesktopPosterKey:m.posterKeyDesktop,updatedAt:Date.now()}));
  const logo=media(4);const mobile=media(5,true);
  const full={...settings(),whatsappMessage:'Hello',magnifierSize:250,magnifierZoom:2,logoHeight:64,heroSubtitle:'Subtitle',heroDescription:'Description',heroOfferBadgeText:'Offer',heroDesktopAccount:'prepared',heroMobileAccount:'prepared',showProductsSection:true,
    logoMediaJson:JSON.stringify(logo),logoUrl:logo.url,logoKey:logo.key,
    heroDesktopMediaJson:JSON.stringify(m),heroDesktopVideoUrl:m.url,heroDesktopVideoKey:m.key,heroDesktopPosterUrl:m.posterUrlDesktop,heroDesktopPosterKey:m.posterKeyDesktop,
    heroMobileMediaJson:JSON.stringify(mobile),heroMobileVideoUrl:mobile.url,heroMobileVideoKey:mobile.key,heroMobilePosterUrl:mobile.posterUrlMobile,heroMobilePosterKey:mobile.posterKeyMobile,
    heroButtonsJson:JSON.stringify(Array.from({length:8},(_,i)=>({id:`button-${i}`,text:'Button',link:'/projects',linkType:'internal',style:'primary'})))};
  for(const section of['products','projects','offers'])for(const suffix of['Label','Title']){full[`${section}Section${suffix}`]='Section';full[`${section}Section${suffix}Size`]=32;}
  t.diagnostic(`settings phase: full update (all fields, ${JSON.parse(full.heroButtonsJson).length} buttons; default required=8)`);
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),full));
  t.diagnostic('settings phase: full update passed');
  await environment.clearFirestore();
  t.diagnostic('settings phase: full create');
  await assertSucceeds(setDoc(doc(db,'settings','appSettings'),full));
  t.diagnostic('settings phase: full create passed');
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{logoMedia:media()}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroDesktopMediaJson:'x'.repeat(12001)}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroTitle:42}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtons:[{id:'valid',text:'Valid',link:'/',linkType:'internal',style:'primary'}]}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtonsJson:[]}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtonsJson:'x'.repeat(30001)}));
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{heroButtonsJson:'not JSON'}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtons:[{id:'one',text:42,link:'/',linkType:'internal',style:'primary'}]}));
  for(const entry of[42,'not map',null,{id:'one',text:'Button',link:'/',style:'primary'},{id:'one',text:'Button',link:'/',linkType:'internal',style:'primary',role:'admin'}])await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtons:[entry]}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{CLOUDINARY_SECRET:'no'}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{whatsappNumber:deleteField()}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroDesktopVideoUrl:'https://foreign.example/movie.mp4'}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{logoUrl:42}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{logoUrl:'x'.repeat(2301)}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{logoKey:'x'.repeat(513)}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroMobileVideoKey:'private/source.mp4'}));
  await seed({'settings/appSettings':{...full,heroButtons:[{id:'old',text:'Legacy',link:'/',linkType:'internal',style:'primary'}],logoUrl:publicBase+'legacy/logo.jpg',logoKey:'legacy/logo.jpg'}});
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{heroTitle:'Keep same-field legacy'}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroButtons:[{id:'changed',text:'Changed',link:'/',linkType:'internal',style:'primary'}]}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroMobileVideoUrl:publicBase+'legacy/logo.jpg'}));
});
// Schema-only regression: synthetic values, no production business content.
function legacySettingsShape() {
  const result={whatsappNumber:'201000000000',updatedAt:Date.now(),magnifierSize:250,magnifierZoom:1.8,logoHeight:120,showProductsSection:true,
    heroTitle:'عنوان تجريبي للموقع',heroSubtitle:'تفاصيل تجريبية مختصرة',heroDescription:'وصف عربي تجريبي للتحقق من حفظ الإعدادات مع الملفات القديمة',heroOfferBadgeText:'عرض تجريبي',heroDesktopAccount:'legacy',heroMobileAccount:'legacy',whatsappMessage:'رسالة تجريبية منفصلة تماما عن محتوى الموقع الحقيقي',
    heroButtons:[{id:'fixture-projects',text:'مشروعات تجريبية',link:'/projects',linkType:'internal',style:'primary'},{id:'fixture-products',text:'منتجات تجريبية',link:'/products',linkType:'internal',style:'secondary'}]};
  for(const section of['products','projects','offers']){result[`${section}SectionLabel`]='قسم تجريبي';result[`${section}SectionTitle`]='عنوان تجريبي';result[`${section}SectionLabelSize`]=18;result[`${section}SectionTitleSize`]=48;}
  for(const [url,key,name,extension]of[['logoUrl','logoKey','logo','png'],['heroDesktopVideoUrl','heroDesktopVideoKey','desktop-video','mp4'],['heroDesktopPosterUrl','heroDesktopPosterKey','desktop-poster','jpg'],['heroMobileVideoUrl','heroMobileVideoKey','mobile-video','mp4'],['heroMobilePosterUrl','heroMobilePosterKey','mobile-poster','jpg']]){result[key]=`legacy-fixture/${name}.${extension}`;result[url]=publicBase+result[key];}
  return result;
}
test('actual-schema 36-field legacy settings permit section font save and mixed prepared media replacement',async(t)=>{
  const db=owner();const legacy=legacySettingsShape();assert.equal(Object.keys(legacy).length,36);
  await seed({'settings/appSettings':legacy});
  t.diagnostic('legacy regression phase: section font save with all10legacyroots');
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{productsSectionLabelSize:20,productsSectionTitleSize:54,updatedAt:Date.now()}));
  const prepared=media(70,true);
  t.diagnostic('legacy regression phase: one new prepared hero and remaining legacy roots');
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{heroDesktopMediaJson:JSON.stringify(prepared),heroDesktopVideoUrl:prepared.url,heroDesktopVideoKey:prepared.key,heroDesktopPosterUrl:prepared.posterUrlDesktop,heroDesktopPosterKey:prepared.posterKeyDesktop,updatedAt:Date.now()}));
  await assertSucceeds(updateDoc(doc(db,'settings','appSettings'),{productsSectionLabelSize:21,productsSectionTitleSize:55,updatedAt:Date.now()}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroMobileVideoUrl:'https://foreign.example/new.mp4'}));
  await assertFails(updateDoc(doc(db,'settings','appSettings'),{heroMobileVideoUrl:legacy.logoUrl}));
});
// Synthetic23-field public-current-offer schema; no production IDs/copy/media.
function legacyCurrentOfferShape() {
  return {title:'عنوان عرض تجريبي مستقل',description:'وصف عربي تجريبي للتحقق من تحديث فيديو العرض الحالي مع الاحتفاظ بالصورة القديمة والتنسيق والإحصاءات',status:'current',startDate:Timestamp.fromMillis(1577836800000),
    imageUrl:publicBase+'legacy-offer-fixture/image.jpg',imageKey:'legacy-offer-fixture/image.jpg',videoUrl:publicBase+'legacy-offer-fixture/video.mp4',videoKey:'legacy-offer-fixture/video.mp4',
    posterUrlDesktop:publicBase+'legacy-offer-fixture/poster-desktop.jpg',posterKeyDesktop:'legacy-offer-fixture/poster-desktop.jpg',posterUrlMobile:publicBase+'legacy-offer-fixture/poster-mobile.jpg',posterKeyMobile:'legacy-offer-fixture/poster-mobile.jpg',
    badgeText:'عرض تجريبي',badgePositionMobile:'top-left',badgePositionDesktop:'top-left',badgeOrientationMobile:'horizontal',badgeOrientationDesktop:'horizontal',badgeSizeMobile:120,badgeSizeDesktop:125,currentMobileHeight:400,currentDesktopHeight:600,currentDesktopWidth:60,
    stats:{totalViews:12,totalClicks:3,mobileViews:8,desktopViews:4,history:Array.from({length:6},(_,i)=>({date:`2020-01-0${i+1}`,views:2,clicks:0}))}};
}
function fullOfferVideoPatch(legacy,prepared) {
  const {status,startDate,stats,imageUrl,imageKey,...uiCopyAndLayout}=legacy;
  void status;void startDate;void stats;void imageUrl;void imageKey;
  return {...uiCopyAndLayout,videoMediaJson:JSON.stringify(prepared),videoUrl:prepared.url,videoKey:prepared.key,posterUrlDesktop:prepared.posterUrlDesktop,posterKeyDesktop:prepared.posterKeyDesktop,posterUrlMobile:prepared.posterUrlMobile,posterKeyMobile:prepared.posterKeyMobile};
}
test('full actual-schema legacy current offer supports prepared video edits and atomic full replacement',async(t)=>{
  const db=owner();const legacy=legacyCurrentOfferShape();assert.equal(Object.keys(legacy).length,23);const prepared=media(80,true);
  for(const withPointer of[false,true]){
    await environment.clearFirestore();
    await seed({'offers/legacy-full':legacy,...(withPointer?{'settings/currentOfferPublication':{offerId:'legacy-full',revision:1}}:{})});
    t.diagnostic(`full offer video update with pointer ${withPointer?'present':'absent'}`);
    await assertSucceeds(updateDoc(doc(db,'offers','legacy-full'),fullOfferVideoPatch(legacy,prepared)));
    t.diagnostic(`full offer video update passed with pointer ${withPointer?'present':'absent'}`);
    const saved=(await getDoc(doc(db,'offers','legacy-full'))).data();assert.deepEqual(saved.stats,legacy.stats);assert.equal(saved.imageUrl,legacy.imageUrl);assert.equal(saved.imageKey,legacy.imageKey);assert.equal(saved.startDate.toMillis(),legacy.startDate.toMillis());
    await assertFails(updateDoc(doc(db,'offers','legacy-full'),{stats:{...legacy.stats,totalViews:999}}));
  }
  const image=media(81);const {stats,...withoutStats}=legacy;void stats;
  const replacement={...withoutStats,...fullOfferVideoPatch(legacy,media(82,true)),title:'عرض تجريبي جديد بالكامل',startDate:Timestamp.now(),imageUrl:image.url,imageKey:image.key,imageMediaJson:JSON.stringify(image)};
  const rejected=writeBatch(db);rejected.set(doc(db,'offers','full-next'),replacement);rejected.set(doc(db,'settings','currentOfferPublication'),{offerId:'full-next',revision:2});
  t.diagnostic('full offer replacement rollback when former current was not archived');await assertFails(rejected.commit());
  assert.equal((await getDoc(doc(db,'offers','full-next'))).exists(),false);assert.equal((await getDoc(doc(db,'offers','legacy-full'))).data().status,'current');assert.equal((await getDoc(doc(db,'settings','currentOfferPublication'))).data().offerId,'legacy-full');
  const replacementBatch=writeBatch(db);replacementBatch.update(doc(db,'offers','legacy-full'),{status:'archived',endDate:Timestamp.now()});replacementBatch.set(doc(db,'offers','full-next'),replacement);replacementBatch.set(doc(db,'settings','currentOfferPublication'),{offerId:'full-next',revision:2});
  t.diagnostic('atomic full-schema replacement archives legacy offer and publishes prepared payload');await assertSucceeds(replacementBatch.commit());
  t.diagnostic('atomic full-schema replacement passed');
  assert.equal((await getDoc(doc(db,'offers','legacy-full'))).data().status,'archived');assert.deepEqual((await getDoc(doc(db,'offers','legacy-full'))).data().stats,legacy.stats);assert.equal((await getDoc(doc(db,'settings','currentOfferPublication'))).data().offerId,'full-next');
});
test('current offers require atomic pointer publication and previous current archival',async()=>{
  const db=owner();await assertFails(setDoc(doc(db,'offers','lonely'),offer(20,'current')));
  await assertSucceeds(publish(db,'first'));
  const invalid=writeBatch(db);invalid.set(doc(db,'offers','second'),offer(21,'current'));invalid.set(doc(db,'settings','currentOfferPublication'),{offerId:'second',revision:2});await assertFails(invalid.commit());
  assert.equal((await getDoc(doc(db,'offers','first'))).data().status,'current');
  assert.equal((await getDoc(doc(db,'offers','second'))).exists(),false);
  await assertSucceeds(publish(db,'second','first',2));
  assert.equal((await getDoc(doc(db,'offers','first'))).data().status,'archived');
});
test('archive and restore participate in the pointer; soft-deleted offers cannot return',async()=>{
  const db=owner();await publish(db,'first');
  const archive=writeBatch(db);archive.update(doc(db,'offers','first'),{status:'archived',endDate:Timestamp.now()});archive.set(doc(db,'settings','currentOfferPublication'),{offerId:null,revision:2});await assertSucceeds(archive.commit());
  const restore=writeBatch(db);restore.update(doc(db,'offers','first'),{status:'current',endDate:deleteField()});restore.set(doc(db,'settings','currentOfferPublication'),{offerId:'first',revision:3});await assertSucceeds(restore.commit());
  const remove=writeBatch(db);remove.update(doc(db,'offers','first'),{isDeleted:true,status:'archived',deletedAt:Timestamp.now(),endDate:Timestamp.now()});remove.set(doc(db,'settings','currentOfferPublication'),{offerId:null,revision:4});await assertSucceeds(remove.commit());
  const stale=writeBatch(db);stale.update(doc(db,'offers','first'),{isDeleted:false,status:'current'});stale.set(doc(db,'settings','currentOfferPublication'),{offerId:'first',revision:5});await assertFails(stale.commit());
});
test('a legacy current offer can retain its media while its owner edits copy before pointer bootstrap',async()=>{
  const legacy=offer(1,'current');legacy.videoUrl=publicBase+'hero-videos/old.mp4';legacy.videoKey='hero-videos/old.mp4';delete legacy.videoMediaJson;await seed({'offers/legacy':legacy});
  await assertSucceeds(updateDoc(doc(owner(),'offers','legacy'),{title:'Legacy content edit'}));
});
test('owner cannot pollute or replay the private publication pointer',async()=>{
  const db=owner();await assertSucceeds(setDoc(doc(db,'settings','currentOfferPublication'),{offerId:null,revision:1}));
  await assertFails(updateDoc(doc(db,'settings','currentOfferPublication'),{revision:1}));
  await assertFails(updateDoc(doc(db,'settings','currentOfferPublication'),{offerId:'missing',revision:2}));
  await assertFails(updateDoc(doc(db,'settings','currentOfferPublication'),{revision:2,role:'admin'}));
});
