"use client";

import { useEffect, useId, useRef, useState } from "react";

type Point = [number, number];
const shift = ([x,y]:Point, dx:number, dy:number):Point => [x+dx,y+dy];

// Project the two hinged pads onto the axes of the beige chair's 1448 x 1086 frame.
function pad(a:Point,b:Point,c:Point,d:Point) {
  const corners=[a,b,c,d];
  const curve=corners.map(([x,y],i)=>{
    const [nx,ny]=corners[(i+1)%4];
    const [px,py]=corners[(i+3)%4];
    const r=Math.min(0.36,18/Math.hypot(px-x,py-y));
    const s=Math.min(0.36,18/Math.hypot(nx-x,ny-y));
    return (i?"L":"M")+(x+(px-x)*r)+" "+(y+(py-y)*r)+" Q"+x+" "+y+" "+(x+(nx-x)*s)+" "+(y+(ny-y)*s);
  });
  return curve.join(" ")+" Z";
}

export default function PoweredFootrest({open}:{open:boolean}) {
  const uid=useId().replace(/:/g,"");
  const color=(name:string)=>"url(#"+uid+name+")";
  const [t,setT]=useState(open?1:0);
  const position=useRef(open?1:0);
  useEffect(()=>{
    const end=open?1:0;
    const start=position.current;
    if (start===end) return;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
    const duration=1450*Math.abs(end-start);
    let frame=0;
    let origin:number|undefined;
    function tick(now:number) {
      origin ??= now;
      const f=reduced.matches?1:Math.min(1,(now-origin)/duration);
      position.current=f===1?end:start+(end-start)*f*f*(3-2*f);
      setT(position.current);
      if(f<1) frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[open]);
  if(t===0) return null;

  // The carriage advances first. Rotation lifts the leading edge as the rails unfold.
  const angle=t*Math.PI*0.51;
  const reach=115*Math.sin(t*Math.PI/2);
  const lift=42*t*t;
  const dx=155*Math.sin(angle);
  const dy=155*Math.cos(angle)+64*Math.sin(angle);
  const a:Point=[853+reach,751+reach*.43-lift];
  const b:Point=[1148+reach,649+reach*.36-lift];
  const c=shift(b,dx,dy-6);
  const d=shift(a,dx,dy);
  const depth=51*Math.sin(angle);
  const top=pad(a,b,c,d);
  return <g data-part="footrest" opacity={Math.min(1,t*10)}>
    <defs>
      <linearGradient id={uid+"edge"} x2="0.15" y2="1">
        <stop stopColor="#c6b294"/><stop offset=".48" stopColor="#aa9476"/><stop offset="1" stopColor="#67533e"/>
      </linearGradient>
      <linearGradient id={uid+"cloth"} x1="0.2" y1="0" x2=".55" y2="1">
        <stop stopColor="#927d60"/><stop offset=".12" stopColor="#cfbc9f"/>
        <stop offset=".38" stopColor="#efdfc8"/><stop offset=".76" stopColor="#ddc8a9"/><stop offset="1" stopColor="#ac967a"/>
      </linearGradient>
      <radialGradient id={uid+"shadow"}><stop stopColor="#1d160e" stopOpacity=".58"/><stop offset="1" stopColor="#1d160e" stopOpacity="0"/></radialGradient>
      <pattern id={uid+"weave"} patternUnits="userSpaceOnUse" width="7" height="5" patternTransform="rotate(-21)">
        <path d="M0 1h4m1 2h2" stroke="#fff6dc" strokeOpacity=".25" strokeWidth="1.4"/>
        <path d="M0 4h3m2-3h2" stroke="#65513b" strokeOpacity=".12"/>
      </pattern>
    </defs>
    <ellipse cx={1040+reach} cy="895" rx={221+t*70} ry="72" transform="rotate(-17 1130 895)" fill={color("shadow")} opacity={t}/>
    <path d="M853 754Q1018 700 1144 650Q1158 681 1154 786L856 910Z" fill="#211d19"/>
    <path d="M855 875L1154 764V793L855 914Z" fill="#504438"/>
    {[0.84,0.14].map(k=>{
      const x=855+294*k, y=755-103*k;
      const endX=x+reach+dx*.6;
      const endY=y+reach*.43-lift+dy*.6+depth;
      const jointX=(x+endX)/2, jointY=(y+endY)/2+85-t*23;
      return <g key={k} strokeLinecap="round" strokeLinejoin="round">
        {[0,38].map(offset=><g key={offset}>
          <path d={`M${x} ${y+118-offset} L${jointX} ${jointY+offset} L${endX} ${endY-offset/2}`} fill="none" stroke="#18181a" strokeWidth="20"/>
          <path d={`M${x} ${y+115-offset} L${jointX} ${jointY-4+offset} L${endX} ${endY-4-offset/2}`} fill="none" stroke="#575754" strokeWidth="5"/>
          <circle cx={jointX} cy={jointY+offset} r="6" fill="#c1bcb1" stroke="#282521" strokeWidth="3"/>
        </g>)}
      </g>;
    })}
    <path d={pad([851,750],[1146,645],shift(b,6,29),shift(a,1,34))} fill={color("edge")}/>
    <path d={pad([851,750],[1146,645],shift(b,7,0),shift(a,7,0))} fill={color("cloth")} stroke="#82705c" strokeWidth="2"/>
    <path d={pad(a,d,shift(d,-3,depth),shift(a,-3,depth))} fill={color("edge")}/>
    <path d={pad(shift(d,-6,-22),shift(c,0,-20),shift(c,0,depth),shift(d,-4,depth))} fill={color("edge")} stroke="#857158" strokeWidth="2"/>
    <path d={top} fill={color("cloth")} stroke="#99866c" strokeWidth="2"/>
    <path d={top} fill={color("weave")}/>
    <path d={`M${d[0]+10} ${d[1]+6} Q${(d[0]+c[0])/2} ${(d[1]+c[1])/2+12} ${c[0]-7} ${c[1]+6}`} fill="none" stroke="#e7d6b9" strokeWidth="2.5" opacity={t}/>
  </g>;
}
