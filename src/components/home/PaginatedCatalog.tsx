"use client";

import { useEffect, useRef, useState } from "react";
import ProjectsGrid from "@/components/home/ProjectsGrid";
import ProductsGrid from "@/components/home/ProductsGrid";
import { getProjectsPage } from "@/lib/firestore/projects";
import { getProductsPage } from "@/lib/firestore/products";
import { mergeCatalogItems, type CatalogPage } from "@/lib/catalog-page";
import type { Project } from "@/types/project";
import type { Product } from "@/types/product";

type CatalogProps = {kind: "projects"; initialPage: CatalogPage<Project>} | {kind: "products"; initialPage: CatalogPage<Product>};

export default function PaginatedCatalog({kind, initialPage}: CatalogProps) {
  const [items, setItems] = useState<Array<Project | Product>>(initialPage.items);
  const [cursor, setCursor] = useState(initialPage.cursor);
  const [hasMore, setHasMore] = useState(initialPage.hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const request = useRef<AbortController | null>(null);
  const pending = useRef(false);

  useEffect(() => {
    generation.current++; request.current?.abort(); pending.current = false;
    setItems(initialPage.items); setCursor(initialPage.cursor); setHasMore(initialPage.hasMore); setLoading(false); setError("");
    return () => {generation.current++; request.current?.abort(); pending.current = false;};
  }, [kind, initialPage]);

  async function loadMore() {
    if (pending.current || !hasMore || !cursor) return;
    pending.current = true; setLoading(true); setError("");
    const currentGeneration = generation.current;
    const controller = new AbortController(); request.current = controller;
    const active = () => !controller.signal.aborted && currentGeneration === generation.current;
    try {
      const page = kind === "projects"
        ? await getProjectsPage(cursor, controller.signal)
        : await getProductsPage(cursor, controller.signal);
      if (!active()) return;
      setItems(previous => mergeCatalogItems<Project | Product>(previous, page.items));
      setCursor(page.cursor); setHasMore(page.hasMore);
    } catch (failure) {
      if (!active()) return;
      setError(failure instanceof Error ? failure.message : "تعذر تحميل المزيد. العناصر المعروضة ما زالت موجودة.");
    } finally {
      if (active()) {pending.current = false; setLoading(false);}
    }
  }

  return <>
    {items.length ? kind === "projects" ? <ProjectsGrid projects={items as Project[]} /> : <ProductsGrid products={items as Product[]} />
      : <p className="py-12 text-center text-text-secondary">{kind === "projects" ? "لا توجد مشاريع لعرضها حالياً" : "لا توجد منتجات لعرضها حالياً"}</p>}
    <div className="mt-8 text-center" aria-live="polite">
      {error && <p role="alert" className="mb-3 text-red-700">تعذر تحميل المزيد. تقدر تعيد المحاولة، والعناصر المعروضة محفوظة.</p>}
      {hasMore && <button type="button" disabled={loading} onClick={() => void loadMore()} className="rounded-full border border-primary px-8 py-3 font-medium text-primary disabled:opacity-60">
        {loading ? "جاري تحميل المزيد…" : error ? "إعادة المحاولة" : "عرض المزيد"}
      </button>}
      {items.length > 0 && !hasMore && <p className="text-sm text-text-secondary">تم عرض كل {kind === "projects" ? "المشاريع" : "المنتجات"}.</p>}
    </div>
  </>;
}
