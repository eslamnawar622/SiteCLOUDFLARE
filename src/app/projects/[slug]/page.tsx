import { projectSearchTitle, searchPreview } from "@/lib/search-preview";
import CatalogSchema from "@/components/shared/CatalogSchema";
import { galleryDescriptions } from "@/lib/gallery-descriptions";
import type { Metadata } from "next";
import { categoryPath, rooms } from "@/lib/project-directory";
import ProjectView from "@/components/projects/ProjectView";
import { catalogDetailPath } from "@/lib/site-seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { portfolioDetail } from "@/lib/project-portfolio";
import { getSettings } from "@/lib/firestore/settings";
import ProjectGalleryLightbox from "@/components/projects/ProjectGalleryLightbox";

export const dynamic = "force-dynamic";

type DetailPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = await portfolioDetail(slug);
  if (entry && !entry.original) {
    const p = entry.project;
    return searchPreview(catalogDetailPath("projects", slug),p.title,p.description,p.mainImage,p.title,"ar_SA");
  }
  const project = entry?.original;
  if (!project) return { robots: { index: false } };

  const title = projectSearchTitle(project.title, project.location);
  const summary = project.shortDescription?.trim() || project.description?.trim();
  const [cover] = galleryDescriptions([project.mainImage], title);
  const description = summary && summary.length > 20 && summary !== title
    ? summary
    : [title, cover !== title ? cover : "", "شاهد صور المشروع وتفاصيل التصميم من أكسيس ديزاين ستوديو."].filter(Boolean).join(". ");
  return searchPreview(
    catalogDetailPath("projects", project.slug), title, description, project.mainImage, cover,
  );
}

export default async function ProjectDetailPage({
  params,
}: DetailPageProps) {
  const { slug } = await params;
  const entry = await portfolioDetail(slug);
  if (!entry) notFound();
  if (!entry.original || rooms(entry.project).length) return <ProjectView project={entry.project}/>;
  const project = entry.original;
  const settings = await getSettings();

  return (
    <div className="bg-surface min-h-screen">
      <CatalogSchema item={project} />
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-12">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-primary font-medium hover:text-primary-dark transition-colors mb-8"
        >
          كل المشاريع
        </Link>
        <Link href={categoryPath(entry.project.category)} className="ms-5 text-primary hover:underline">{entry.project.category}</Link>

        <ProjectGalleryLightbox
          mainImage={project.mainImage}
          gallery={project.gallery || []}
          galleryMedia={project.galleryMedia}
          title={project.title}
          descriptions={galleryDescriptions(
            [project.mainImage, ...(project.gallery || []).filter(src => src !== project.mainImage)],
            project.title
          )}
          badgeText={project.badgeText}
          magnifierSize={settings?.magnifierSize}
          magnifierZoom={settings?.magnifierZoom}
        />

        <div className="mb-8 mt-6">
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">
            {project.title}
          </h1>
          <div className="flex items-center gap-4 text-text-muted mb-4">
            <span>{project.location}</span>
            <span className="w-1 h-1 rounded-full bg-border-custom" />
            <span>{project.year}</span>
            {project.type && (
              <>
                <span className="w-1 h-1 rounded-full bg-border-custom" />
                <span>{project.type}</span>
              </>
            )}
          </div>
          <p className="text-text-secondary leading-relaxed text-lg whitespace-pre-line">
            {project.description || project.shortDescription}
          </p>
        </div>
      </div>
    </div>
  );
}