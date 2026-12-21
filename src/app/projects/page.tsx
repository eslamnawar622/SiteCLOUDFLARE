import { searchPreview } from "@/lib/search-preview";
import { cache } from "react";
import { CatalogListSchema } from "@/components/shared/CatalogSchema";
import type { Metadata } from "next";
import { getProjectsPage } from "@/lib/firestore/projects";
import PaginatedCatalog from "@/components/home/PaginatedCatalog";

const getFirstPage = cache(getProjectsPage);

export async function generateMetadata(): Promise<Metadata> {
  const { items } = await getFirstPage();
  return searchPreview(
    "/projects", "مشاريع التصميم الداخلي والمعماري",
    "تصفّح صور تصميم فيلا في الرياض ومجلس كلاسيكي في الطائف ومطعم في مكة المكرمة، وشاهد توزيع الأثاث والإضاءة في مشاريع أكسيس ديزاين ستوديو.",
    items[0]?.mainImage || "/icon.png", items[0]?.title || "Axis Design Studio",
  );
}

export const dynamic = "force-dynamic";

export default async function AllProjectsPage() {
  const page = await getFirstPage();

  return (
    <main className="bg-surface min-h-screen py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-text-primary">
            كل المشاريع
          </h1>
          <p className="text-text-secondary mt-2">
            تصفح كل أعمالنا في التصميم المعماري والداخلي
          </p>
        </div>

        <CatalogListSchema kind="projects" items={page.items} />
        <PaginatedCatalog key="projects" kind="projects" initialPage={page} />
      </div>
    </main>
  );
}