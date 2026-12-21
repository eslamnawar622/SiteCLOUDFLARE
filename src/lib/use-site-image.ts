"use client";

import {useMediaUploader} from "./media-upload-client";

/** Small CMS forms store one ready URL and key. Never publish the original. */
export function useSiteImage(scope: string, maxWidth: number) {
  const uploader = useMediaUploader("site-image:" + scope, "site-image");
  return async (file: File) => {
    if (!file.type.startsWith("image/")) throw new Error("اختر صورة فقط");
    const result = await uploader.upload(file);
    const variants = result?.variants.filter(v => v.role === "image" && v.format === "webp")
      .sort((a,b) => a.width - b.width || a.bytes - b.bytes);
    const ready = variants?.find(v => v.width >= maxWidth) ?? variants?.at(-1);
    if (!ready?.key || !ready.url) throw new Error("لم يكتمل تجهيز الصورة. لم تتغير الصورة المنشورة.");
    uploader.clear();
    return {url: ready.url, key: ready.key};
  };
}
