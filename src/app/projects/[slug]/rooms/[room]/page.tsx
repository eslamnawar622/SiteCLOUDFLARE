import { notFound } from "next/navigation";
import { rooms, roomPath } from "@/lib/project-directory";
import { portfolioDetail } from "@/lib/project-portfolio";
import { searchPreview } from "@/lib/search-preview";
import ProjectView from "@/components/projects/ProjectView";

export const dynamic = "force-dynamic";
type Props={params:Promise<{slug:string;room:string}>};
async function detail({params}:Props) {
  const {slug,room}=await params;
  const entry=await portfolioDetail(slug);
  if (!entry) notFound();
  const project=entry.project;
  const section=rooms(project).find(s=>s.name===room || encodeURIComponent(s.name)===room);
  if (!section) notFound();
  return {project,room:section};
}
export async function generateMetadata(props:Props) {
  const {project,room}=await detail(props);
  const title=room.name+" في "+project.title;
  const related = rooms(project).filter(s=>s.name!==room.name).slice(0,2).map(s=>s.name);
  return searchPreview(roomPath(project,room.name),title,
    "شاهد تصميم "+title+" من أعمال أكسيس ديزاين ستوديو. استكشف أيضًا "+related.join(" و")+" ضمن المشروع نفسه.",
    room.images[0],title,"ar_SA");
}
export default async function Room(props:Props) {
  return <ProjectView {...await detail(props)}/>;
}
