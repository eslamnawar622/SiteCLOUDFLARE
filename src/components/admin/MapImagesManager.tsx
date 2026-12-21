"use client";
import { useSiteImage } from "@/lib/use-site-image";



import { useState } from "react";
import Image from "@/components/shared/PreparedImage";
import { MapImage } from "@/types/map";

interface MapImagesManagerProps {
  images: MapImage[];
  onChange: (images: MapImage[]) => void;
  folder: string; // اسم المجلد في R2 (مثال: "الخريطة/المقر-الرئيسي")
  namePrefix: string; // بادئة اسم الملف
}

export default function MapImagesManager({
  images,
  onChange,
  folder,
  namePrefix,
}: MapImagesManagerProps) {
  const preparePhoto = useSiteImage("map:" + folder + ":" + namePrefix, 1600);
  const [uploading, setUploading] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setUploading(true);
    try {
      const uploaded = await preparePhoto(file);
      onChange([...images, { url: uploaded.url, key: uploaded.key }]);
    } catch (error) {
      console.error(error);
      alert("فشل رفع الصورة، حاول تاني");
    } finally {
      setUploading(false);
    }
  }

  async function handleRemove(img: MapImage) {
    if (!confirm("متأكد إنك عايز تمسح الصورة دي؟")) return;
    onChange(images.filter((i) => i.key !== img.key));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3">
        {images.map((img) => (
          <div
            key={img.key}
            className="relative w-20 h-20 rounded-lg overflow-hidden border border-border group"
          >
            <Image src={img.url} alt="" fill className="object-cover" sizes="80px" />
            <button
              type="button"
              onClick={() => handleRemove(img)}
              className="absolute inset-0 bg-black/60 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
            >
              🗑️ حذف
            </button>
          </div>
        ))}

        <label className="w-20 h-20 rounded-lg border-2 border-dashed border-border flex items-center justify-center text-text-muted text-xs cursor-pointer hover:border-primary hover:text-primary transition-colors">
          {uploading ? "..." : "+ صورة"}
          <input
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>
    </div>
  );
}