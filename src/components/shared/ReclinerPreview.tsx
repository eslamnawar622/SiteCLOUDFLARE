"use client";

import {createContext, useContext, useId, useRef, useState, type ReactNode} from "react";
import PoweredFootrest from "./PoweredFootrest";
import {Hand, Zap, Waves} from "lucide-react";
import Image from "./PreparedImage";
import type {MediaResult} from "@/lib/media/types";
import {extras, models, quote} from "@/lib/recliner";

function isPowered(index: number) {
  return index === 1 || index === 2; // Electric and massage
}

function useSelection() {
  const [type,selectModel] = useState(0);
  const [extended,setExtended] = useState(false);
  function setType(index:number) {
    selectModel(index);
    setExtended(isPowered(index));
  }
  const [ids,setIds] = useState<number[]>([]);
  return {type,setType,ids,setIds,extended,setExtended};
}
const Selection = createContext<ReturnType<typeof useSelection> | null>(null);
export function SelectionProvider({children}:{children:ReactNode}) {
  const selection = useSelection();
  return <Selection.Provider value={selection}>{children}</Selection.Provider>;
}
export function useRecliner() {
  const selection = useContext(Selection);
  if (!selection) throw new Error("Missing recliner selection");
  return selection;
}

// The illustrations are keyed to this exact frame, never to an album position.
export const previewFrame = "https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev/media/v1/abb7bc4b-42d4-462c-a141-1193d21100ca/image-1600.webp";

export function ModelPicture({index}:{index:number}) {
  const Icon = [Hand,Zap,Waves][index];
  return <svg aria-hidden="true" viewBox="0 0 132 82" className="mx-auto mt-1 w-full max-w-28">
    <ellipse cx="62" cy="74" rx="49" ry="4" fill="#161616" opacity=".12"/>
    <g stroke="#614634" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M37 64h45v8H37z" fill="#342a24"/>
      <path d="M30 52 15 19q-2-12 11-12h16q8 0 12 11l7 23 19 2 4 21H38z" fill="#b88f70"/>
      <path d="M24 11q15-11 24 0l5 13-22 5zM32 30l21-5 7 16-19 7z" fill="#ebc9a9"/>
      <path d="M56 40h32q8 0 7 11H55z" fill="#ebc9a9"/>
      <path d={index===0?"M79 51h16l-1 16H79z":"M79 51l33-12 4 10-33 14z"} fill="#caa180"/>
      <rect x="32" y="38" width="49" height="30" rx="8" fill="#d2a986"/>
      <rect x="30" y="34" width="53" height="12" rx="6" fill="#f1d4b5"/>
      {index===0?<path d="m48 58 12-6" strokeWidth="5" strokeLinecap="round"/>:<rect x="45" y="51" width="16" height="7" rx="3" fill="#262529"/>}
    </g>
    {index===2 && <path d="M51 12q10 8 5 18m2-21q11 10 6 22m2-24q13 12 7 26" fill="none" stroke="#c74423" strokeWidth="3" strokeLinecap="round"/>}
    <circle cx="103" cy="19" r="17" fill="white"/>
    <Icon x={92} y={8} width={22} height={22} color="#4834ae"/>
  </svg>;
}

function Scene({media}:{media:MediaResult}) {
  const {ids,type,extended}=useRecliner();
  const id=useId().replace(/:/g,"");
  const paint=(name:string)=>"url(#"+id+name+")";
  return <div className="relative overflow-hidden rounded-xl aspect-[4/3] w-full">
    <Image src={previewFrame} media={media} alt="كرسي ليزي بوي بيج" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-contain" priority />
    <svg aria-hidden="true" className="absolute inset-0 size-full" viewBox="0 0 1448 1086">
      <defs>
        <linearGradient id={id+"steel"} x2="0" y2="1"><stop stopColor="#62666c"/><stop offset=".45" stopColor="#222428"/><stop offset="1" stopColor="#090a0c"/></linearGradient>
        <linearGradient id={id+"screen"} x2="1" y2="1"><stop stopColor="#8899ab"/><stop offset=".5" stopColor="#283349"/><stop offset="1" stopColor="#121321"/></linearGradient>
        <radialGradient id={id+"light"}><stop stopColor="#fff9cf" stopOpacity=".95"/><stop offset="1" stopColor="#ffda71" stopOpacity="0"/></radialGradient>
        <radialGradient id={id+"pulse"}><stop stopColor="#ffde8a"/><stop offset=".5" stopColor="#fc6424" stopOpacity=".75"/><stop offset="1" stopColor="#fc6424" stopOpacity="0"/></radialGradient>
      </defs>
      <PoweredFootrest open={extended}/>
      {type===2 && <g>{[195,278,361].map((y,i)=><g key={y}>{[455,690].map(x=><circle key={x} cx={x+i*28} cy={y} r="73" fill={paint("pulse")}/>)}</g>)}</g>}
      {isPowered(type) && <g transform="matrix(1 .42 0 1 538 561)">
        <rect width="122" height="74" rx="30" fill={paint("steel")} stroke="#a9a6a2" strokeWidth="4"/>
        {[33,87].map(x=><circle cx={x} cy="37" r="21" fill="#52565c" stroke="#bfc1c4" strokeWidth="3" key={x}/>)}
        <path d="m26 40 7-8 7 8m40-6 7 8 7-8" fill="none" stroke="white" strokeWidth="4"/>
      </g>}
      {ids.includes(0) && <g data-part="phone">
        <ellipse cx="726" cy="459" rx="64" ry="20" fill="#30281d" opacity=".3"/>
        <ellipse cx="725" cy="448" rx="48" ry="18" fill={paint("steel")}/>
        <path d="M725 445q0-125 129-153l69-25" stroke="#151619" strokeWidth="22" fill="none"/>
        <path d="M721 441q0-124 130-153l69-25" stroke="#73767b" strokeWidth="4" fill="none"/>
        <g transform="translate(857 154) rotate(12 58 102)">
          <rect width="112" height="209" rx="20" fill="#121216" stroke="#787b7e" strokeWidth="5"/>
          <rect x="6" y="6" width="100" height="197" rx="16" fill={paint("screen")}/>
          <rect x="37" y="10" width="38" height="8" rx="4"/>
          <path d="M-4 85v50m120-50v50" stroke="#171619" strokeWidth="14" strokeLinecap="round"/>
        </g>
      </g>}
      {ids.includes(1) && <g data-part="lamp">
        <ellipse cx="1070" cy="374" rx="156" ry="81" fill={paint("light")}/>
        <ellipse cx="1155" cy="350" rx="42" ry="15" fill={paint("steel")}/>
        <path d="M1155 350C1194 100 1094 84 1044 152" fill="none" stroke="#151619" strokeWidth="18"/>
        <path d="M1152 347C1191 100 1091 84 1041 152" fill="none" stroke="#777" strokeWidth="3"/>
        <g transform="translate(1044 152) rotate(28)">
          <rect x="-36" y="-10" width="72" height="86" rx="26" fill={paint("steel")}/>
          <ellipse cy="68" rx="35" ry="16" fill="#fffacc" stroke="#333" strokeWidth="5"/>
          <circle cy="76" r="77" fill={paint("light")}/>
        </g>
      </g>}
      {ids.includes(2) && <g data-part="usb" transform="matrix(1 .38 0 1 702 620)">
        <rect width="108" height="71" rx="16" fill={paint("steel")} stroke="#aaa" strokeWidth="4"/>
        <rect x="21" y="16" width="66" height="31" rx="5" fill="#08090b" stroke="#d9d9d9" strokeWidth="5"/>
        <path d="M28 26h52" stroke="#59b5ff" strokeWidth="9"/>
        <circle cx="54" cy="58" r="4" fill="#77e5ff"/>
      </g>}
    </svg>
  </div>;
}

export default function ReclinerPreview({media,base}:{media:MediaResult; base?:number}) {
  const {type,ids,extended,setExtended}=useRecliner();
  const control=isPowered(type) ? (
    <button type="button" className="rounded-full bg-primary text-white px-4 min-h-11 font-bold text-sm hover:bg-primary-dark focus-visible:outline-2 focus-visible:outline-offset-2"
      onClick={()=>setExtended(value=>!value)}>
      {extended ? "طيّ مسند القدمين" : "فتح مسند القدمين"}
    </button>
  ) : null;
  const modal=useRef<HTMLDialogElement>(null);
  const summary=[models(0)[type].name,...extras.filter((_,i)=>ids.includes(i))].join("، ");
  return <>
    <button type="button" className="relative block w-full cursor-zoom-in" aria-label={"تكبير المعاينة، "+summary} onClick={()=>modal.current?.showModal()}>
      <Scene media={media}/>
      {base !== undefined && <span aria-hidden="true" className="absolute bottom-2 left-2 flex items-center gap-2 rounded-lg bg-[#171533]/95 px-3 py-1 text-sm text-white">
        الإجمالي <strong className="text-xl sm:text-2xl font-extrabold">{quote(base,type,ids).total.toLocaleString("ar-SA")} ر.س</strong>
      </span>}
    </button>
    <div className="flex gap-2 items-center justify-between mt-2">
      {control}
      <p className="text-xs leading-5 text-text-secondary flex-1">{isPowered(type) ? "حركة المسند والإضافات توضيحية." : "معاينة توضيحية، قد يختلف شكل الإضافات ومكان تركيبها."}</p>
    </div>
    <dialog ref={modal} className="m-auto w-[min(94vw,105vh)] rounded-xl bg-surface-raised p-2 text-text-primary backdrop:bg-black/80">
      <div className="flex items-center justify-between px-2 py-2"><span>{summary}</span>
        <button type="button" className="p-2 underline" onClick={()=>modal.current?.close()}>إغلاق</button>
      </div>
      <Scene media={media}/>
      {control && <div className="text-center mt-2">{control}</div>}
    </dialog>
  </>;
}
