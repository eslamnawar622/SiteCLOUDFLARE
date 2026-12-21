import { searchPreview } from "@/lib/search-preview";
import { cache } from "react";
import { CatalogListSchema } from "@/components/shared/CatalogSchema";
import type { Metadata } from "next";
import { getProductsPage } from "@/lib/firestore/products";
import PaginatedCatalog from "@/components/home/PaginatedCatalog";

const getFirstPage = cache(getProductsPage);

export async function generateMetadata(): Promise<Metadata> {
  const { items } = await getFirstPage();
  return searchPreview(
    "/products", "الأثاث والديكور",
    "تصفّح أثاث أكسيس ديزاين ستوديو بالصور والمقاسات والأسعار بالريال السعودي، وتواصل مع الفريق للاستفسار عن القطعة المناسبة لمساحتك.",
    items[0]?.mainImage || "/icon.png", items[0]?.name || "Axis Design Studio",
  );
}

export const dynamic = "force-dynamic";

export default async function AllProductsPage() {
  const page = await getFirstPage();

  return (
    <main className="bg-surface min-h-screen py-16 px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-text-primary">
            كل المنتجات
          </h1>
          <p className="text-text-secondary mt-2">
            تصفح كل منتجاتنا من أثاث وديكور
          </p>
        </div>

        <CatalogListSchema kind="products" items={page.items} />
        <PaginatedCatalog key="products" kind="products" initialPage={page} />
      </div>
    </main>
  );
}