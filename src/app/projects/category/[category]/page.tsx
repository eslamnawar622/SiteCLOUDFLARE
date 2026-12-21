import { notFound } from "next/navigation";
import { categoryKey, categoryPath, groupsOf, projectPath } from "@/lib/project-directory";
import { portfolioList } from "@/lib/project-portfolio";
import { searchPreview } from "@/lib/search-preview";
import { Tiles, Trail } from "@/components/projects/Directory";

export const dynamic = "force-dynamic";
type Props = {params:Promise<{category:string}>};
async function section({params}:Props) {
  const {category} = await params;
  const group = groupsOf(await portfolioList()).find(g=>categoryKey(g.name)===category || encodeURIComponent(categoryKey(g.name))===category);
  if (!group) notFound();
  return group;
}
const headings:Record<string,string> = {
  residential:"التصميم الداخلي للشقق السكنية", villas:"تصميم الفلل والقصور",
  commercial:"تصميم المقاهي والمشاريع التجارية", resorts:"تصميم المنتجعات",
  offices:"تصميم المكاتب الإدارية", individual:"مشاريع تصميم منفصلة",
};
export async function generateMetadata(props:Props) {
  const {name,items} = await section(props);
  const examples = items.slice(0,3).map(p=>p.title).join("، ");
  return searchPreview(categoryPath(name),headings[categoryKey(name)] || name,
    "من أعمال أكسيس ديزاين ستوديو في قسم "+name+"، "+examples+". شاهد الصور وتفاصيل التصميم لكل مشروع.",
    items[0].mainImage,items[0].title,"ar_SA");
}
export default async function Category(props:Props) {
  const {name,items} = await section(props);
  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-10">
    <Trail items={[{name,href:categoryPath(name)}]}/>
    <h1 className="text-3xl font-bold text-text-primary md:text-4xl">{headings[categoryKey(name)] || name}</h1>
    <Tiles title={name} large={items.length===2} items={items.map(p=>({
      name:p.title,href:projectPath(p),src:p.mainImage,media:p.galleryMedia,
      caption:p.location && !p.title.includes(p.location) ? p.location : undefined,
    }))}/>
  </main>;
}
