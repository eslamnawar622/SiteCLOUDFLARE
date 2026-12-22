import { getFeaturedProjects } from "@/lib/firestore/projects";
import { getPublicSettings } from "@/lib/public-settings";
import Link from "next/link";
import portfolio from "@/lib/project-photos.json";
import { portfolioPhoto } from "@/lib/portfolio-media";
import ProjectsGrid, { type ProjectCard } from "@/components/home/ProjectsGrid";

const highlights = [
  ["rashed-villa", "a1fd1e0c3eaabbf7b8d3", "مجلس بطابع عربي يجمع بين الأقواس المزخرفة والخشب الطبيعي."],
  ["jeddah-apartment", "4321cf445c47c663b086", "صالة استقبال بألوان هادئة وإضاءة مخفية تبرز انحناءات الأثاث."],
  ["ray-cafe", "d5888aec554dfdd50e9d", "تصميم يربط هوية المقهى بتفاصيل الجلسات والخامات الخشبية."],
  ["resort", "4ad154a0f62c39cb7231", "واجهة بألوان رملية وتفاصيل خشبية تنسجم مع أشجار النخيل."],
] as const;

function homeProjects(featured: ProjectCard[]) {
  // Admin selections take priority. Fill remaining homepage slots from the portfolio.
  const cards = [...featured];
  for (const [slug, cover, shortDescription] of highlights) {
    if (cards.length >= highlights.length) break;
    if (cards.some(card => card.slug === slug)) continue;
    const project = portfolio.find(item => item.slug === slug);
    if (!project) continue;
    const key = project.rooms.some(room => room.photos.includes(cover)) ? cover : project.rooms[0]?.photos[0];
    if (!key) continue;
    cards.push({ id: "drive-" + slug, slug, title: project.title, type: project.category,
      mainImage: portfolioPhoto(key), shortDescription });
  }
  return cards;
}

export default async function ProjectsPreview() {
  const [featured, settings] = await Promise.all([
    getFeaturedProjects(),
    getPublicSettings(),
  ]);

  const projects = homeProjects(featured);
  const label = settings?.projectsSectionLabel || "أعمالنا";
  const title = settings?.projectsSectionTitle || "أحدث المشاريع";
  const labelSize = settings?.projectsSectionLabelSize || 14;
  const titleSize = settings?.projectsSectionTitleSize || 32;

  if (!projects || projects.length === 0) {
    return (
      <section className="bg-background py-16 px-6 md:px-12">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10">
            <p
              className="text-primary font-semibold mb-3 tracking-wide"
              style={{ fontSize: labelSize }}
            >
              {label}
            </p>
            <span
              className="inline-block bg-primary text-white font-bold px-6 py-2 rounded-full"
              style={{ fontSize: titleSize }}
            >
              {title}
            </span>
          </div>
          <div className="text-center py-12 text-text-muted">
            لا توجد مشاريع لعرضها حالياً
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="bg-background py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-6">
          <p
            className="text-primary font-semibold mb-3 tracking-wide"
            style={{ fontSize: labelSize }}
          >
            {label}
          </p>
          <span
            className="inline-block bg-primary text-white font-bold px-6 py-2 rounded-full"
            style={{ fontSize: titleSize }}
          >
            {title}
          </span>
        </div>

        <div className="flex justify-end mb-10">
          <Link
            href="/projects"
            className="text-primary font-medium hover:text-primary-dark transition-colors"
          >
            عرض الكل ←
          </Link>
        </div>

        <ProjectsGrid projects={projects} />
      </div>
    </section>
  );
}