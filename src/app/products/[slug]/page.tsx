import ReclinerOptions from "@/components/shared/ReclinerOptions";
import { reclinerSlug } from "@/lib/recliner";
import { searchPreview } from "@/lib/search-preview";
import CatalogSchema from "@/components/shared/CatalogSchema";
import { galleryDescriptions, reclinerDiagram } from "@/lib/gallery-descriptions";
import { buildWhatsAppLink } from "@/lib/whatsapp";
import type { Metadata } from "next";
import { cache } from "react";
import { catalogDetailPath } from "@/lib/site-seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug } from "@/lib/firestore/products";
import { getSettings } from "@/lib/firestore/settings";
import { getProductInquirySettings } from "@/lib/firestore/productInquiry";
import ProjectGalleryLightbox from "@/components/projects/ProjectGalleryLightbox";

const getProduct = cache(getProductBySlug);

type DetailPageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: DetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) return { robots: { index: false } };

  const name = product.name.trim().replace("كنبه موردرن", "كنبة مودرن");
  const context = product.category?.trim();
  const title = context && !name.includes(context) ? `${name} – ${context}` : name;
  const summary = product.shortDescription?.trim() || product.description?.trim();
  const [cover] = galleryDescriptions([product.mainImage], title);
  const description = summary && summary.length > 20 && summary !== title
    ? summary
    : [title, cover !== title ? cover : "", "تصفّح صور المنتج ومقاساته وتواصل مع أكسيس ديزاين ستوديو للاستفسار عن الطلب."].filter(Boolean).join(". ");
  return searchPreview(
    catalogDetailPath("products", product.slug), title, description, product.mainImage, cover,
  );
}

export default async function ProductDetailPage({
  params,
}: DetailPageProps) {
  const { slug } = await params;
  const [product, settings, inquirySettings] = await Promise.all([
    getProduct(slug),
    getSettings(),
    getProductInquirySettings(),
  ]);

  if (!product) {
    notFound();
  }

  const recliner = product.slug === reclinerSlug;
  const whatsappMessage = inquirySettings.messageTemplate.replace(
    "{productName}",
    product.name
  );
  const whatsappUrl = buildWhatsAppLink(inquirySettings.whatsappNumber, whatsappMessage);

  return (
    <div className="bg-surface min-h-screen">
      <CatalogSchema item={product} />
      <div className="max-w-6xl mx-auto px-6 md:px-12 py-12">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 text-primary font-medium hover:text-primary-dark transition-colors mb-8"
        >
          ← الرجوع لكل المنتجات
        </Link>

        <ProjectGalleryLightbox
          previewPrice={recliner ? product.price : undefined}
          productDetails={recliner ? (
            <div className="min-w-0">
              <h1 className="text-3xl font-bold text-text-primary mb-5">{product.name}</h1>
              <ReclinerOptions base={product.price} phone={inquirySettings.whatsappNumber} intro={whatsappMessage} />
            </div>
          ) : undefined}
          diagram={recliner ? reclinerDiagram : undefined}
          galleryHeading="صور المنتج"
          mainImage={product.mainImage}
          gallery={product.gallery || []}
          galleryMedia={product.galleryMedia}
          title={product.name}
          descriptions={galleryDescriptions(
            [product.mainImage, ...(product.gallery || []).filter(src => src !== product.mainImage)],
            product.name
          )}
          badgeText={product.category}
          magnifierSize={settings?.magnifierSize}
          magnifierZoom={settings?.magnifierZoom}
        />

        <div className="mb-8 mt-6">
          {!recliner && <>
          <h1 className="text-3xl md:text-4xl font-bold text-text-primary mb-3">
            {product.name}
          </h1>
          <div className="flex items-center gap-4 text-text-muted mb-4">
            <span className="text-primary font-bold text-xl">
              {product.price.toLocaleString("ar-SA")} ر.س
            </span>
            {product.category && (
              <>
                <span className="w-1 h-1 rounded-full bg-border-custom" />
                <span>{product.category}</span>
              </>
            )}
          </div>
          </>}
          <p className="text-text-secondary leading-relaxed text-lg whitespace-pre-line">
            {product.description || product.shortDescription}
          </p>
        </div>

        {!recliner && <div className="mt-16 text-center bg-primary rounded-2xl p-10">
          <h3 className="text-2xl font-semibold text-white mb-3">
            عجبك المنتج؟
          </h3>
          <p className="text-white/80 mb-6">
            دوس على الزرار وابعتلنا استفسارك مباشرة عن المنتج ده
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-white hover:bg-white/90 text-primary px-8 py-3 rounded-full font-medium transition-colors"
          >
            {inquirySettings.buttonText}
          </a>
        </div>}
      </div>
    </div>
  );
}