import { reclinerSlug } from "@/lib/recliner";
import { searchPreview } from "@/lib/search-preview";
import { cache } from "react";
import { CatalogListSchema } from "@/components/shared/CatalogSchema";
import type { Metadata } from "next";
import { getProductsPage } from "@/lib/firestore/products";
import ProductsGrid from "@/components/home/ProductsGrid";
import PaginatedCatalog from "@/components/home/PaginatedCatalog";

const getFirstPage = cache(getProductsPage);

export async function generateMetadata(): Promise<Metadata> {
  const { items } = await getFirstPage();
  return searchPreview(
    "/products", "الأثاث والديكور",
    "تصفّح منتجات أكسيس ديزاين ستوديو بالصور والأسعار بالريال السعودي وتواصل معنا للاستفسار عن الألوان والتوصيل.",
    items[0]?.mainImage || "/icon.png", items[0]?.name || "Axis Design Studio",
  );
}

export const dynamic = "force-dynamic";

export default async function AllProductsPage() {
  const page = await getFirstPage();
  const single = !page.hasMore && page.items.length === 1 && page.items[0].slug === reclinerSlug;

  return (
    <main className={single ? "recliner-catalog bg-surface min-h-screen py-6 md:py-10 px-4 md:px-12" : "bg-surface min-h-screen py-16 px-6 md:px-12"}>
      <div className="max-w-7xl mx-auto">
        {single ? <h1 className="text-center text-2xl font-bold mb-6">المنتجات</h1> : <div className="mb-10 text-center">
          <h1 className="text-3xl md:text-4xl font-semibold text-text-primary">
            كل المنتجات
          </h1>
          <p className="text-text-secondary mt-2">
            تصفّح الأثاث المتاح واطّلع على الصور والأسعار
          </p>
        </div>}

        <CatalogListSchema kind="products" items={page.items} />
        {single ? <ProductsGrid products={page.items} eager /> : <PaginatedCatalog key="products" kind="products" initialPage={page} />}
      </div>
    </main>
  );
}