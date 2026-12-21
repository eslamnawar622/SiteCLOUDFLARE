"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import Image from "@/components/shared/PreparedImage";
import type { MediaResult } from "@/lib/media/types";
import { X, ChevronRight, ChevronLeft } from "lucide-react";
import ReclinerPreview, {previewFrame, SelectionProvider} from "../shared/ReclinerPreview";
import ImageMagnifier from "./ImageMagnifier";

interface ProjectGalleryLightboxProps {
  productDetails?: React.ReactNode;
  previewPrice?: number;
  galleryHeading?: string;
  diagram?: string;
  mainImage: string;
  gallery: string[];
  galleryMedia?: MediaResult[];
  title: string;
  descriptions?: string[];
  badgeText?: string | null;
  magnifierSize?: number;
  magnifierZoom?: number;
}

export default function ProjectGalleryLightbox({
  productDetails,
  previewPrice,
  diagram,
  galleryHeading = "صور المشروع",
  mainImage,
  gallery,
  galleryMedia,
  title,
  descriptions,
  badgeText,
  magnifierSize = 170,
  magnifierZoom = 2,
}: ProjectGalleryLightboxProps) {
  // بناء قائمة موحدة: الصورة الرئيسية الأول، وباقي صور الجاليري من غيرها لو مكررة
  const images = [mainImage, ...gallery.filter((url) => url !== mainImage)];

  const preview = productDetails && images.includes(previewFrame) ? galleryMedia?.find(m => m.url === previewFrame) : undefined;
  const diagramIndex = diagram ? images.indexOf(diagram) : -1;
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{x:number;y:number} | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  const openLightbox = useCallback((index: number) => {
    setCurrentIndex(index);
    setIsOpen(true);
  }, []);

  const closeLightbox = useCallback(() => {
    setIsOpen(false);
  }, []);

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  // التحكم بالكيبورد
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    };

    const modal = dialog.current;
    const previousOverflow = document.body.style.overflow;
    modal?.showModal();
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      modal?.close();
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, goNext, goPrev, closeLightbox]);

  return (
    <>
      <SelectionProvider>
      <div className={productDetails ? "grid lg:grid-cols-[1.25fr_1fr] gap-6 lg:gap-10 mb-10" : "contents"}>
      <div className={productDetails ? "recliner-visual self-start sticky top-20 lg:top-24 z-10 bg-surface" : "relative mb-6"}>
        {preview ? <ReclinerPreview media={preview} base={previewPrice} /> : <ImageMagnifier
          src={mainImage}
          media={galleryMedia?.find(media => media.url === mainImage)}
          alt={descriptions?.[0] || title}
          className={productDetails ? "w-full aspect-[4/3] rounded-2xl" : "w-full aspect-[16/9] rounded-2xl"}
          imgClassName={productDetails ? "object-contain" : "object-cover"}
          sizes={productDetails ? "(min-width: 1024px) 560px, 100vw" : "100vw"}
          priority
          zoom={magnifierZoom}
          lensSize={magnifierSize}
          onClick={() => openLightbox(0)}
        />}
        {diagramIndex >= 0 && (
          <button type="button" onClick={() => openLightbox(diagramIndex)}
            className="w-full flex justify-between flex-wrap items-center gap-2 py-3 text-sm text-text-primary">
            <span>العرض ٩٠ × العمق ٨٢ × الارتفاع ١١٠ سم</span>
            <span className="underline underline-offset-4 text-primary font-semibold">عرض رسم المقاسات</span>
          </button>
        )}
        {!productDetails && badgeText && (
          <div className="absolute z-10 top-4 right-4 bg-blue-600 text-white px-4 py-1.5 rounded-full text-sm font-medium">
            {badgeText}
          </div>
        )}
      </div>

      {productDetails}
      </div>
      </SelectionProvider>

      {/* جاليري الصور الفرعية */}
      {images.length > 1 && (
        <div>
          <h2 className="text-xl font-semibold text-text-primary mb-4">
            {galleryHeading}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {images.map((url, index) => index === 0 && !preview ? null : (
              <ImageMagnifier
                key={index}
                imgClassName={productDetails ? "object-contain" : "object-cover"}
                src={url}
                media={galleryMedia?.find(media => media.url === url)}
                alt={descriptions?.[index] || `${title} - صورة ${index + 1}`}
                className="aspect-[4/3] rounded-xl border border-border hover:opacity-90 transition-opacity"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                zoom={magnifierZoom}
                lensSize={magnifierSize}
                onClick={() => openLightbox(index)}
              />
            ))}
          </div>
        </div>
      )}

      {/* اللايت بوكس */}
      {isOpen && (
        <dialog
          ref={dialog}
          aria-label={title}
          onCancel={closeLightbox}
          className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 open:flex items-center justify-center backdrop:bg-black/70"
          onClick={closeLightbox}
        >
          <button
            type="button"
            onClick={closeLightbox}
            className="absolute z-10 top-4 right-4 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
            aria-label="إغلاق"
          >
            <X size={28} />
          </button>

          <div dir="ltr" aria-live="polite" className="absolute z-10 top-4 left-4 text-white/80 text-sm bg-white/10 px-3 py-1.5 rounded-full">
            {currentIndex + 1} / {images.length}
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goPrev();
              }}
              className="absolute z-10 right-4 md:right-8 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label="الصورة السابقة"
            >
              <ChevronRight size={32} />
            </button>
          )}

          <div
            className="relative w-[90vw] h-[80vh] max-w-5xl touch-pan-y touch-pinch-zoom"
            onTouchStart={e => {
              const t=e.touches[0];
              touch.current=e.touches.length===1 ? {x:t.clientX,y:t.clientY}:null;
            }}
            onTouchCancel={()=>{touch.current=null;}}
            onTouchEnd={e=>{
              const start=touch.current;
              touch.current=null;
              if (!start || images.length<2 || !e.changedTouches.length) return;
              const dx=e.changedTouches[0].clientX-start.x;
              const dy=e.changedTouches[0].clientY-start.y;
              if (Math.abs(dx)>Math.max(48,Math.abs(dy)*1.5)) {
                if (dx>0) goNext(); else goPrev();
              }
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={images[currentIndex]}
              media={galleryMedia?.find(media => media.url === images[currentIndex])}
              alt={descriptions?.[currentIndex] || `${title} - صورة ${currentIndex + 1}`}
              fill
              className="object-contain"
              sizes="90vw"
              priority
            />
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
              className="absolute z-10 left-4 md:left-8 text-white/80 hover:text-white p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
              aria-label="الصورة التالية"
            >
              <ChevronLeft size={32} />
            </button>
          )}
        </dialog>
      )}
    </>
  );
}