"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Image from "@/components/shared/PreparedImage";
import type { Product } from "@/types/product";

// Match the approved photos by asset, so admin reordering cannot change their labels.
const photos = new Map([
  ["e204f314-fae4-4dc2-886e-caae4f378cf0", "بني"],
  ["abb7bc4b-42d4-462c-a141-1193d21100ca", "بيج"],
  ["1e2d72c5-a85c-454c-b896-857d3876c61e", "أزرق"],
  ["a7dd5282-a8ec-46bd-be4e-f17cccb18593", "رمادي"],
]);

export default function ReclinerShowcase({product, eager}: {product:Product; eager:boolean}) {
  const card = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = card.current;
    if (!node || eager || !("IntersectionObserver" in window)) return;
    // Keep the homepage's floating social links off the thumbnails while the card passes behind them.
    const observer = new IntersectionObserver(([entry]) => {
      node.toggleAttribute("data-clear-social", entry.isIntersecting);
    }, {rootMargin: "-100px 0px"});
    observer.observe(node);
    return () => observer.disconnect();
  }, [eager]);
  const [selected, setSelected] = useState("");
  const album = product.galleryMedia ?? [];
  const options = [product.mainImage];
  for (const assetId of photos.keys()) {
    const item = album.find(image => image.assetId === assetId);
    if (item && product.gallery?.includes(item.url) && !options.includes(item.url)) options.push(item.url);
  }
  const active = options.includes(selected) ? selected : product.mainImage;
  const mediaFor = (src:string) => album.find(item=>item.url===src);
  const label = (src:string) => [product.name,photos.get(mediaFor(src)?.assetId ?? "")].filter(Boolean).join(" ");
  return (
    <article ref={card} className="relative mx-auto max-w-[1120px] overflow-hidden rounded-[22px] bg-surface-raised text-text-primary min-[761px]:grid min-[761px]:grid-cols-[54%_46%] min-[761px]:items-center">
      <div>
        <div className="relative aspect-[4/3]" aria-live="polite">
          <Image src={active} media={mediaFor(active)} alt={label(active)} fill
            className="object-cover" sizes="(max-width: 760px) 94vw, (max-width: 1240px) 49vw, 605px"
            loading={eager || selected ? "eager" : "lazy"} />
        </div>
        {options.length > 1 && <div role="group" aria-label="صور الكرسي" className="relative z-10 grid grid-cols-4 gap-2 p-2">
          {options.slice(0,4).map(src => (
            <button key={src} type="button" aria-label={"عرض " + label(src)} aria-pressed={src===active}
              onClick={()=>setSelected(src)}
              className="cursor-pointer rounded-xl border-2 border-transparent p-[3px] hover:border-primary/50 aria-pressed:border-primary focus-visible:outline-2 focus-visible:outline-primary">
              <span className="relative block aspect-[4/3] overflow-hidden rounded-lg">
                <Image src={src} media={mediaFor(src)} alt="" fill sizes="(max-width: 760px) 21vw, 138px" className="object-cover" />
              </span>
            </button>
          ))}
        </div>}
      </div>
      <div className="p-5 min-[761px]:p-[8%]">
        <Link href={`/products/${product.slug}`} className="group block after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-primary">
          <span className="font-bold text-sm text-primary">{product.category}</span>
          <h2 className="my-2 text-[clamp(2rem,4vw,3.375rem)] font-bold leading-normal">{product.name}</h2>
          <p className="text-text-secondary text-lg leading-relaxed">يدوي، كهربائي أو مساج. جرّب مسند القدمين وشاهد الإضافات على الكرسي قبل الطلب.</p>
          <strong className="block text-2xl lg:text-[28px] text-primary font-extrabold mt-4 mb-6">يبدأ من {product.price.toLocaleString("ar-SA")} ر.س</strong>
          <span className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-white py-3 px-5 lg:px-7 font-bold text-sm lg:text-base group-hover:bg-primary-dark">
            جرّب الكرسي واختر الإضافات <ArrowLeft size={18} aria-hidden="true" />
          </span>
        </Link>
      </div>
    </article>
  );
}
