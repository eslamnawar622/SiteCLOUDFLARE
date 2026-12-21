import { galleryDescriptions } from "@/lib/gallery-descriptions";
import { categoryPath, projectPath, rooms, roomPath, type Entry } from "@/lib/project-directory";
import { jsonLd, siteUrl } from "@/lib/site-seo";
import { getPublicSettings } from "@/lib/public-settings";
import { Tiles, Trail } from "./Directory";
import ProjectGalleryLightbox from "./ProjectGalleryLightbox";

function photoCount(n:number) {
  if (n === 1) return "صورة واحدة";
  if (n === 2) return "صورتان";
  return new Intl.NumberFormat("ar-SA").format(n)+(n%100>=3 && n%100<=10 ? " صور":" صورة");
}

export default async function ProjectView({project:p,room}: {project:Entry;room?:ReturnType<typeof rooms>[number]}) {
  const sections=rooms(p);
  const images=room?.images ?? p.gallery;
  const name=room ? room.name+" في "+p.title : p.title;
  const url=siteUrl+(room ? roomPath(p,room.name) : projectPath(p));
  const settings=await getPublicSettings();
  const schema={
    "@context":"https://schema.org","@type":room?"ImageGallery":"CreativeWork","@id":url+"#item",name,url,
    creator:{"@type":"Organization","@id":siteUrl+"/#organization",name:"Axis Design Studio"},
    image:images.map(src=>new URL(src,siteUrl).href),
    ...(p.location && {contentLocation:{"@type":"Place",name:p.location}}),
    ...(room ? {isPartOf:{"@id":siteUrl+projectPath(p)+"#item"}} :
      {description:p.description,hasPart:sections.map(s=>({"@type":"ImageGallery",name:s.name,"@id":siteUrl+roomPath(p,s.name)+"#item"}))}),
  };
  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-10">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:jsonLd(schema)}} />
    <Trail items={[{name:p.category,href:categoryPath(p.category)},{name:p.title,href:projectPath(p)},
      ...(room?[{name:room.name,href:roomPath(p,room.name)}]:[])]}/>
    <h1 className="text-3xl font-bold leading-tight text-text-primary md:text-5xl">{name}</h1>
    {!room && <p className="mt-4 max-w-3xl whitespace-pre-line text-lg leading-8 text-text-secondary">{p.description}</p>}
    {!room && sections.length ? <Tiles title={p.title} items={sections.map(s=>({
      name:s.name,href:roomPath(p,s.name),src:s.images[0],media:p.galleryMedia,
      caption:photoCount(s.images.length),
    }))}/> : <div className="mt-8">
      <ProjectGalleryLightbox key={url} mainImage={images[0]} gallery={images}
        galleryMedia={p.galleryMedia?.filter(media=>images.includes(media.url))}
        title={name} descriptions={galleryDescriptions(images,name)}
        magnifierSize={settings?.magnifierSize} magnifierZoom={settings?.magnifierZoom}/>
    </div>}
  </main>;
}
