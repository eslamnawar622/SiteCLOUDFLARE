// Geographic dataset and client locations are supplied by the site wrapper.
const places={
 EGY:["مصر",29.8,26.8],SAU:["السعودية",44,22.7],ARE:["الإمارات",55,23.2],
 BHR:["البحرين",51.4,28.5,50.55,26.1],KWT:["الكويت",47.4,30.2,47.5,29.35],
 OMN:["عُمان",57.2,20.2],QAT:["قطر",54,26,51.2,25.3],SYR:["سوريا",38.6,35.6],
 JOR:["الأردن",36,29.9],LBN:["لبنان",33.1,34.6,35.82,33.86],IRQ:["العراق",44.1,33.6],YEM:["اليمن",47.3,15.7],
 LBY:["ليبيا",17.6,27.1],SDN:["السودان",29.2,17.5],IRN:["إيران",54,32.8],PAK:["باكستان",67.9,28.7]
};

export function mountAtlas(root, { regions, world }, offices, totals) {
 const events = new AbortController();
 const get = (name) => root.querySelector('[data-atlas="' + name + '"]');
 const canvas = root.querySelector("canvas");
 const ctx = canvas.getContext("2d");
 if (!ctx) return () => {};
 const logo = get("branch-logo");
 const plot = get("map-plot");
 const hatchTile = document.createElement("canvas");
 hatchTile.width = 15;
 hatchTile.height = 15;
 const hatchContext = hatchTile.getContext("2d");
 hatchContext.beginPath();
 hatchContext.moveTo(0, 15); hatchContext.lineTo(15, 0);
 hatchContext.strokeStyle = "#f8fbff59";
 hatchContext.lineWidth = 1.2;
 hatchContext.stroke();

 const theme = getComputedStyle(root);
 const atlas = {
  ramp:["#f2f0ea","#eef1fb","#c8d0f2","#a4b1ea","#8293e3","#5f75db"],
  context:"#f5f3ef", border:"#a9a5b1",regions:"#bdc1d9",
  selected:theme.getPropertyValue("--primary-dark").trim() || "#3548b5",
  leader:theme.getPropertyValue("--primary-dark").trim() || "#3548b5",
 };
 const hatching = ctx.createPattern(hatchTile,"repeat");
 const projectBands = [
  {min:101,label:"أكتر من ١٠٠ مشروع"},{min:81,label:"٨١–١٠٠ مشروع"},
  {min:61,label:"٦١–٨٠ مشروع"},{min:41,label:"٤١–٦٠ مشروع"},
  {min:20,label:"٢٠–٤٠ مشروع"},{min:0,label:"أقل من ٢٠ مشروع"},
 ].map((band,index,all)=>({...band,color:atlas.ramp[all.length-1-index]}));
 function projectBand(count) { return projectBands.find(band=>count>=band.min); }
 function regionProjectCount(country,region) {
  return totals[country]?.[region]??0;
 }
 const regionsByCountry = regions;
 let code="",region="",city="",paths=[],regionPaths=[];
 const worldEntries=world.map(([id,polys])=>({id,polys,name:places[id]?.[0],point:places[id]?.slice(1,3),anchor:places[id]?.slice(3)}));
 const camera={x:0,y:0,baseScale:1,zoom:1,lonRatio:1};
 const pointers=new Map();
 let gesture=null,ignoreClick=false,redraw=0;
 const labels=new Map(),pins=new Map();
function displayRegion(name){
 return name.replace(/^(?:ال)?منطقة\s+/u,"");
}
function choose(c="",r="",t=""){
 if(c!==code||!c){camera.x=0;camera.y=0;camera.zoom=1;}
 code=c;region=r;city=t;
 updateSelection();
}
function selectRegion(name){
 region=name;city="";
 updateSelection();
}
function updateSelection(){
 const countryName=places[code]?.[0];
 get("back").hidden=!code;
 get("up").hidden=!region;
 get("up").textContent=countryName?"↗ "+countryName:"";
 get("map-title").textContent=city||displayRegion(region)||countryName||"كل الدول";

 draw();
}
function openCountry(c,r="",t=""){
 choose(c,r,t);
 get("back").focus({preventScroll:true});
}
function pathFor(polygons,project){
 const p=new Path2D();
 for(const shape of polygons)for(const ring of shape){
  ring.forEach((point,i)=>{const [x,y]=project(point);if(i===0)p.moveTo(x,y);else p.lineTo(x,y);});
  p.closePath();
 }
 return p;
}
function bounds(polygons){
 const vertices=polygons.flatMap(p=>p[0]), xs=vertices.map(p=>p[0]),ys=vertices.map(p=>p[1]);
 return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
function position(button,x,y){
 button.style.left=100*x/canvas.width+"%";button.style.top=100*y/canvas.height+"%";
}
function purge(buttons,active){
 for(const [key,button] of buttons)if(!active.has(key)){button.remove();buttons.delete(key);}
}
function draw(){
 const height=canvas.getBoundingClientRect().width<590?1000:830;
 if(canvas.height!==height)canvas.height=height;
 const [west,south,east,north]=[9.5,9,75.4,39.8];
 const lonRatio=Math.cos((south+north)*Math.PI/360);
 const ratio=canvas.width/canvas.getBoundingClientRect().width;
 const overviewScale=Math.min(1400/((east-west)*lonRatio),(canvas.height-82)/(north-south));
 let centerX=(west+east)/2,centerY=(south+north)/2;
 camera.baseScale=overviewScale;
 camera.lonRatio=lonRatio;
 if(!code){
  centerX+=(44.2-centerX)*.68;
  centerY+=(23.4-centerY)*.68;
  camera.baseScale*=1.045;
 }
 if(code){
  const entry=worldEntries.find(item=>item.id===code);
  const [left,bottom,right,top]=bounds(entry.polys);
  const focusSaudi=code==="SAU";
  const frameWidth=focusSaudi ? canvas.width*.76 : 1120;
  const frameHeight=focusSaudi ? canvas.height*.73 : canvas.height-130;
  const localScale=Math.min(frameWidth/((right-left)*lonRatio),frameHeight/(top-bottom));
  camera.baseScale=focusSaudi ? localScale : Math.min(overviewScale*1.55,Math.max(overviewScale*1.22,localScale));
  centerX+=((left+right)/2-centerX)*(focusSaudi?1:.72);
  centerY+=((bottom+top)/2-centerY)*(focusSaudi?1:.74);
 }
 const scale=camera.baseScale*camera.zoom;
 const project=([lon,lat])=>[
  canvas.width/2+(lon-centerX-camera.x)*scale*lonRatio,
  canvas.height/2-(lat-centerY-camera.y)*scale
 ];
 ctx.clearRect(0,0,canvas.width,canvas.height);ctx.lineJoin="round";
 paths=worldEntries.map(e=>({...e,path:pathFor(e.polys,project)}));
 regionPaths=[];
 for(const row of paths){
  ctx.fillStyle=row.name ? projectBand(regionsByCountry[row.id] ? 0 : regionProjectCount(row.id,"")).color : atlas.context;
  ctx.fill(row.path,"evenodd");
 }
 for(const row of paths){
  const regions=regionsByCountry[row.id];
  if(!regions)continue;
  ctx.save();ctx.clip(row.path,"evenodd");
  for(const area of regions){
   const count=regionProjectCount(row.id,area.name);
   const path=pathFor(area.polygons,project);
   ctx.fillStyle=projectBand(count).color;
   ctx.fill(path,"evenodd");
   if(hatching&&count>100){ctx.fillStyle=hatching;ctx.fill(path,"evenodd");}
   ctx.strokeStyle=atlas.regions;ctx.lineWidth=row.id===code?1.4:1.1;ctx.stroke(path);
   if(row.id===code)regionPaths.push({id:row.id,region:area.name,name:area.name,point:area.center,count,path});
  }
  ctx.restore();
 }
 for(const row of paths){
  ctx.strokeStyle=row.id===code?atlas.selected:atlas.border;
  ctx.lineWidth=row.id===code?2.7:1.6;ctx.stroke(row.path);
 }
 if(!code){
  const saudi=paths.find(row=>row.id==="SAU");
  ctx.strokeStyle="#fafcff";ctx.lineWidth=5.3;ctx.stroke(saudi.path);
  ctx.strokeStyle=atlas.selected;ctx.lineWidth=2.9;ctx.stroke(saudi.path);
 }
 const selected=region&&regionPaths.find(e=>e.region===region);
 if(selected){ctx.strokeStyle=atlas.selected;ctx.lineWidth=4;ctx.stroke(selected.path);}
 const occupied=drawPins(project,ratio,offices);
 drawLabels(project,ratio,occupied);
}
function drawLabels(project,ratio,occupied){
 const active=new Set();
 const padding=5*ratio;
 const fontSize=ratio*(canvas.getBoundingClientRect().width<=730?11:12);
 ctx.font='600 '+fontSize+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
 occupied.push({left:0,right:62*ratio,top:0,bottom:40*ratio});
 const priority=row=>row.region===region&&row.region ? 0 : !code&&row.id==="SAU" ? 0 : !row.region ? 1 : 2;
 const rows=[...paths,...regionPaths].sort((a,b)=>priority(a)-priority(b)||b.count-a.count);
 for(const row of rows){
  if(!row.name||!row.point)continue;
  const [x,y]=project(row.point);
  if(x<0||x>canvas.width||y<0||y>canvas.height)continue;
  const key=row.id+"|"+(row.region||"");
  active.add(key);
  let button=labels.get(key);
  if(!button){
   button=document.createElement("button");button.type="button";button.className="map-hit";
   const name=row.region?displayRegion(row.name):row.name;
   button.textContent=name;
   button.setAttribute("aria-label",name);
   button.addEventListener("click",()=>{
    if(row.region)selectRegion(row.region);
    else openCountry(row.id);
   });
   get("labels").append(button);labels.set(key,button);
  }
  const selected=Boolean(row.region&&row.region===region);
  button.dataset.active=selected;
  button.dataset.country=!row.region;
  button.dataset.primary=!code&&row.id==="SAU"&&!row.region;
  const size=button.getBoundingClientRect();
  const halfWidth=size.width*ratio/2+padding;
  const halfHeight=size.height*ratio/2+padding;
  const minX=halfWidth,maxX=canvas.width-halfWidth,minY=halfHeight,maxY=canvas.height-halfHeight;
  const targetX=Math.max(minX,Math.min(maxX,x)),targetY=Math.max(minY,Math.min(maxY,y));
  const showLabel=!row.region ? row.id!==code : selected||row.count>0;
  const offsets=[[0,0],[0,20],[0,-20],[16,10],[-16,10],[16,-10],[-16,-10],[0,35],[0,-35]];
  let placement;
  if(showLabel){
   for(const [dx,dy] of offsets){
    const px=targetX+dx*ratio,py=targetY+dy*ratio;
    if(px<minX||px>maxX||py<minY||py>maxY)continue;
    const box={left:px-halfWidth,right:px+halfWidth,top:py-halfHeight,bottom:py+halfHeight};
    if(occupied.some(other=>box.left<other.right&&box.right>other.left&&box.top<other.bottom&&box.bottom>other.top))continue;
    placement={x:px,y:py};occupied.push(box);break;
   }
  }
  button.dataset.quiet=!placement;
  position(button,placement?.x??targetX,placement?.y??targetY);
  if(placement&&row.anchor?.length){
   const [ax,ay]=project(row.anchor);
   ctx.beginPath();ctx.moveTo(placement.x,placement.y);ctx.lineTo(ax,ay);
   ctx.strokeStyle=atlas.regions;ctx.lineWidth=ratio;ctx.stroke();
  }
 }
 purge(labels,active);
}
function drawPins(project,ratio,branchData){
 const visible=branchData.filter(entry=>{
  const [x,y]=project(entry.location);
  return x>=0&&x<=canvas.width&&y>=0&&y<=canvas.height;
 });
 purge(pins,new Set(visible));
 // Separate tap targets in screen space. Leader lines retain the real coordinates.
 const occupied=[];
 ctx.font='600 '+11*ratio+'px "IBM Plex Sans Arabic",Tahoma,sans-serif';
 const offsets=[[0,-24],[-48,-24],[48,-24],[0,38],[-48,38],[48,38],[0,-85],[-96,-24],[96,-24]];
 for(const entry of visible){
   const [cx,cy]=project(entry.location);
   const half=Math.max(23*ratio,ctx.measureText(entry.city).width/2+5*ratio);
   const candidates=offsets.map(([dx,dy])=>{
    const x=Math.max(half,Math.min(canvas.width-half,cx+dx*ratio));
    const y=Math.max(42*ratio,Math.min(canvas.height-23*ratio,cy+dy*ratio));
    return {x,y,left:x-half,right:x+half,top:y-39*ratio,bottom:y+22*ratio};
   });
   const spot=candidates.find(a=>occupied.every(b=>a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom))??candidates[0];
   occupied.push(spot);
   const {x,y}=spot;
   let button=pins.get(entry);
   if(!button){
    button=document.createElement("button");button.type="button";button.className="office-pin";button.setAttribute("aria-label",entry.name);
    button.title=entry.title||entry.name;
    const img=document.createElement("img");img.src=logo.dataset.src;img.alt="";button.append(img);
    {const span=document.createElement("span");span.textContent=entry.city;button.append(span);}
    button.addEventListener("click",()=>openCountry(entry.code,entry.region,entry.city));
    get("pins").append(button);pins.set(entry,button);
   }
   position(button,x,y);
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(cx,cy);ctx.strokeStyle=atlas.leader;ctx.lineWidth=1.4*ratio;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,3.5*ratio,0,Math.PI*2);ctx.fillStyle=atlas.leader;ctx.fill();
 }
 return occupied;
}
function queueDraw(){
 if(!redraw)redraw=requestAnimationFrame(()=>{redraw=0;draw();});
}
function mapPoint({clientX,clientY}){
 const box=canvas.getBoundingClientRect();
 return {x:(clientX-box.left)*canvas.width/box.width,y:(clientY-box.top)*canvas.height/box.height};
}
function shiftCamera(from,to,factor=1){
 const oldScale=camera.baseScale*camera.zoom;
 camera.zoom=Math.max(.82,Math.min(4.2,camera.zoom*factor));
 const newScale=camera.baseScale*camera.zoom;
 const dx=(from.x-canvas.width/2)/oldScale-(to.x-canvas.width/2)/newScale;
 const dy=(to.y-canvas.height/2)/newScale-(from.y-canvas.height/2)/oldScale;
 camera.x=Math.max(-23,Math.min(23,camera.x+dx/camera.lonRatio));
 camera.y=Math.max(-13,Math.min(13,camera.y+dy));
 queueDraw();
}
function gestureState(){
 const [a,b]=pointers.values();
 if(!b)return {center:a,distance:0};
 return {center:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},distance:Math.hypot(a.x-b.x,a.y-b.y)};
}
plot.addEventListener("wheel",event=>{
 event.preventDefault();
 const point=mapPoint(event);
 const unit=event.deltaMode===1?16:event.deltaMode===2?canvas.clientHeight:1;
 const delta=Math.max(-140,Math.min(140,event.deltaY*unit));
 shiftCamera(point,point,Math.exp(-delta*.0026));
},{passive:false,signal:events.signal});
plot.addEventListener("pointerdown",event=>{
 if(event.pointerType==="mouse"&&event.button!==0)return;
 if(!pointers.size)ignoreClick=false;
 pointers.set(event.pointerId,mapPoint(event));
 gesture=gestureState();
 if(pointers.size>1){
  ignoreClick=true;
  for(const id of pointers.keys())plot.setPointerCapture(id);
 }
},{signal:events.signal});
plot.addEventListener("pointermove",event=>{
 if(!pointers.has(event.pointerId))return;
 // Leave one-finger scrolling to the browser, including after a pinch.
 pointers.set(event.pointerId,mapPoint(event));
 if(event.pointerType==="touch" && pointers.size===1)return;
 const next=gestureState();
 if(!ignoreClick){
  const threshold=6*canvas.width/canvas.getBoundingClientRect().width;
  if(Math.hypot(next.center.x-gesture.center.x,next.center.y-gesture.center.y)<threshold)return;
  ignoreClick=true;
  plot.setPointerCapture(event.pointerId);
 }
 canvas.dataset.dragging="true";
 const factor=gesture.distance>0&&next.distance>0?next.distance/gesture.distance:1;
 shiftCamera(gesture.center,next.center,factor);
 gesture=next;
},{signal:events.signal});
for(const name of ["pointerup","pointercancel","lostpointercapture"]){
 plot.addEventListener(name,event=>{
  // A child may lose its implicit capture when the plot takes over a pinch.
  if(name==="lostpointercapture" && event.target!==plot)return;
  if(!pointers.delete(event.pointerId))return;
  gesture=pointers.size?gestureState():null;
  if(!pointers.size || (event.pointerType==="touch" && pointers.size<2))delete canvas.dataset.dragging;
 },{signal:events.signal});
}
plot.addEventListener("pointerleave",event=>{
 if(!ignoreClick&&pointers.delete(event.pointerId))gesture=pointers.size?gestureState():null;
},{signal:events.signal});
plot.addEventListener("click",event=>{
 if(!ignoreClick||event.detail===0)return;
 event.preventDefault();event.stopPropagation();ignoreClick=false;
},{capture:true,signal:events.signal});
plot.addEventListener("keydown",event=>{
 if(event.target!==plot)return;
 const mid={x:canvas.width/2,y:canvas.height/2};
 const moves={ArrowLeft:[70,0],ArrowRight:[-70,0],ArrowUp:[0,70],ArrowDown:[0,-70]};
 if(event.key==="+"||event.key==="="||event.key==="-"){
  event.preventDefault();shiftCamera(mid,mid,event.key==="-"?1/1.22:1.22);
 }else if(moves[event.key]){
  event.preventDefault();
  const [x,y]=moves[event.key];
  shiftCamera(mid,{x:mid.x+x,y:mid.y+y});
 }
},{signal:events.signal});
canvas.addEventListener("click",event=>{
 const b=canvas.getBoundingClientRect(),x=(event.clientX-b.left)*canvas.width/b.width,y=(event.clientY-b.top)*canvas.height/b.height;
 const current=paths.find(e=>e.id===code);
 if(current&&ctx.isPointInPath(current.path,x,y,"evenodd")){
  const local=regionPaths.find(e=>ctx.isPointInPath(e.path,x,y,"evenodd"));
  if(local)selectRegion(local.region);
  return;
 }
 const row=paths.find(e=>e.name&&ctx.isPointInPath(e.path,x,y,"evenodd"));
 if(row)openCountry(row.id);
},{signal:events.signal});
get("back").addEventListener("click",()=>{
 const previous=code;choose();labels.get(previous+"|")?.focus({preventScroll:true});
},{signal:events.signal});
get("up").addEventListener("click",()=>openCountry(code),{signal:events.signal});
for(const band of [...projectBands].reverse()){
 const entry=document.createElement("span");
 const swatch=document.createElement("i");
 swatch.style.setProperty("--swatch",band.color);
 swatch.setAttribute("aria-hidden","true");
 entry.append(swatch,band.label);
 get("project-legend").append(entry);
}
document.fonts.ready.then(() => { if (!events.signal.aborted) draw(); });
 choose("SAU");
 const observer = new ResizeObserver(draw);
 observer.observe(canvas);
 return () => {
  observer.disconnect();
  events.abort();
  if (redraw) cancelAnimationFrame(redraw);
  get("labels").replaceChildren();
  get("pins").replaceChildren();
  get("project-legend").replaceChildren();
 };

}
