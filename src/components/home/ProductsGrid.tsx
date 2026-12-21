"use client";

import ReclinerShowcase from "./ReclinerShowcase";
import { reclinerSlug } from "@/lib/recliner";
import Image from "@/components/shared/PreparedImage";
import Link from "next/link";
import FadeInWhenVisible from "@/components/shared/FadeInWhenVisible";
import type { Product } from "@/types/product";

export default function ProductsGrid({ products, eager = false }: { products: Product[]; eager?: boolean }) {
  if (products.length === 1 && products[0].slug === reclinerSlug) {
    return <ReclinerShowcase key={products[0].mainImage} product={products[0]} eager={eager} />;
  }
  return (
    <div className={products.length === 1 ? "mx-auto max-w-lg" : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"}>
      {products.map((product, index) => {
        const isContain = product.imageFit === "contain";
        const posX = product.imagePositionX ?? 50;
        const posY = product.imagePositionY ?? 50;
        const zoom = product.imageZoom ?? 1;

        return (
          <FadeInWhenVisible key={product.id} delay={Math.min(index, 5) * 0.04}>
            <Link
              href={`/products/${product.slug}`}
              className="group block bg-surface rounded-2xl overflow-hidden border border-border hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 mx-auto"
              style={
                product.cardWidth
                  ? { maxWidth: product.cardWidth, width: "100%" }
                  : undefined
              }
            >
              <div
                className={`relative w-full overflow-hidden ${
                  product.cardHeight ? "" : "aspect-[4/3]"
                } ${isContain ? "bg-surface-raised" : ""}`}
                style={product.cardHeight ? { height: product.cardHeight } : undefined}
              >
                <Image
                  src={product.mainImage}
                media={product.galleryMedia?.find(media => media.url === product.mainImage)}
                  alt={product.name}
                  fill
                  className={`${
                    isContain ? "object-contain" : "object-cover"
                  } transition-transform duration-500`}
                  style={
                    isContain
                      ? undefined
                      : {
                          objectPosition: `${posX}% ${posY}%`,
                          transform: `scale(${zoom})`,
                          transformOrigin: `${posX}% ${posY}%`,
                        }
                  }
                  sizes={products.length === 1 ? "(max-width: 512px) 100vw, 512px" : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"}
                />
                {product.category && (
                  <div className="absolute top-3 right-3 bg-surface-raised/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-medium text-text-secondary">
                    {product.category}
                  </div>
                )}
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold text-text-primary mb-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                {product.price && (
                  <p className="text-primary font-extrabold text-2xl mb-2">
                    {product.slug === reclinerSlug ? "يبدأ من " : ""}{product.price.toLocaleString("ar-SA")} ر.س
                  </p>
                )}
                <p className="text-sm text-text-secondary leading-relaxed line-clamp-2">
                  {product.shortDescription}
                </p>
              </div>
            </Link>
          </FadeInWhenVisible>
        );
      })}
    </div>
  );
}