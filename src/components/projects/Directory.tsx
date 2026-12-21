import Link from "next/link";
import Image from "@/components/shared/PreparedImage";
import { jsonLd, siteUrl } from "@/lib/site-seo";
import type { Entry } from "@/lib/project-directory";

type Crumb = { name: string; href: string };
export type Tile = Crumb & { src:string; caption?:string; media?:Entry["galleryMedia"] };

export function Trail({items}: {items:Crumb[]}) {
  const links = [{name:"الرئيسية",href:"/"},{name:"المشاريع",href:"/projects"},...items];
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({
      "@context":"https://schema.org","@type":"BreadcrumbList",
      itemListElement:links.map(({name,href},i)=>({"@type":"ListItem",position:i+1,name,item:siteUrl+href})),
    })}}/>
    <nav aria-label="مسار الصفحة" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-secondary">
      {links.map(({name,href},i)=><span key={href} className="flex items-center gap-2">
        {i>0 && <span aria-hidden="true">/</span>}
        {i===links.length-1 ? <span aria-current="page">{name}</span> : <Link className="text-primary hover:underline" href={href}>{name}</Link>}
      </span>)}
    </nav>
  </>;
}

export function Tiles({items,title,large=false}: {items:Tile[];title:string;large?:boolean}) {
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd({
      "@context":"https://schema.org","@type":"ItemList",name:title,
      itemListElement:items.map(({name,href,src},i)=>({"@type":"ListItem",position:i+1,name,url:siteUrl+href,image:new URL(src,siteUrl).href})),
    })}}/>
    <ul className={"mt-9 grid gap-5 sm:grid-cols-2 " + (large ? "lg:gap-7" : "lg:grid-cols-3")}>
      {items.map(({name,href,src,caption,media},i)=><li key={href}>
        <Link href={href} aria-label={caption ? name+"، "+caption : name} prefetch={false} className={"group relative isolate flex overflow-hidden rounded-2xl bg-neutral-800 text-white focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-primary " + (large?"aspect-[16/10]":"aspect-[5/4]")}>
          <Image src={src} media={media?.find(m=>m.url===src)} alt={name+" – "+title} fill priority={i===0}
            sizes={large?"(min-width:640px) 50vw, 100vw":"(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"}
            className="-z-20 object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"/>
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/10 to-transparent"/>
          <div className="mt-auto flex w-full items-center justify-between gap-3 p-6 pl-12 xl:pl-6">
            <div><h2 className="text-2xl font-bold text-white md:text-3xl">{name}</h2>
              {caption && <p className="mt-1 text-sm text-white/90">{caption}</p>}</div>
            <span aria-hidden="true" className="text-3xl">←</span>
          </div>
        </Link>
      </li>)}
    </ul>
  </>;
}
