import { searchPreview } from "@/lib/search-preview";
import { categoryPath, groupsOf } from "@/lib/project-directory";
import { portfolioList } from "@/lib/project-portfolio";
import { Tiles, Trail } from "@/components/projects/Directory";

export const dynamic = "force-dynamic";
const title = "مشاريع التصميم الداخلي والمعماري";
const description = "تصفّح أعمال Axis Design Studio حسب نوع المشروع، من شقق جدة وفيلا الرياض إلى المقاهي والمنتجعات. اختر مشروعًا لاستكشاف غرفه بالصور.";
export async function generateMetadata() {
  const list = await portfolioList();
  return searchPreview("/projects", title, description, list[0]?.mainImage || "/icon.png", list[0]?.title || title,"ar_SA");
}
export default async function Projects() {
  const groups = groupsOf(await portfolioList());
  return <main className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-14">
    <Trail items={[]}/>
    <h1 className="text-4xl font-bold text-text-primary md:text-5xl">مشاريعنا</h1>
    <p className="mt-4 text-lg text-text-secondary">اختر نوع المشروع لتستكشف أعمال أكسيس ديزاين ستوديو.</p>
    <Tiles title={title} large items={groups.map(({name,items})=>({
      name,href:categoryPath(name),src:items[0].mainImage,media:items[0].galleryMedia,
    }))}/>
  </main>;
}
