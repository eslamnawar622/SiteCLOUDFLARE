// Keep legacy CMS keys stable and serve verified, versioned variants from R2.
const formerOrigin = "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev";
const currentOrigin = "https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev";
const media: Record<string, string> = {
  "/consultation-section/1783805923351-Screenshot_2026-07-12_003822.png": "/media/consultation-before.8833e4db6a52.webp",
  "/consultation-section/1783805932667-Screenshot_2026-07-12_003832.png": "/media/consultation-after.7cd21093cd19.webp",
  "/hero-videos/1783537556077_video.mp4": "/media/hero-desktop.d07eb67aba07.mp4",
  "/hero-videos/1783537638337_video.mp4": "/media/hero-mobile.36b0bebe3a19.mp4",
  "/عروض/العروض-الحالية/1783834240274_video.mp4": "/media/offer.6428aff09051.mp4",
  "/hero-videos/posters/1783537573000_poster.jpg": "/media/hero-desktop-poster.eae8be3b747f.jpg",
  "/hero-videos/posters/1783537651876_poster.jpg": "/media/hero-mobile-poster.4df0c9a50411.jpg",
  "/عروض/العروض-الحالية/posters/1783834244743_poster_desktop.jpg": "/media/offer-desktop-poster.8f6ca32deecc.jpg",
  "/عروض/العروض-الحالية/posters/1783834244829_poster_mobile.jpg": "/media/offer-mobile-poster.54c667c12cc2.jpg"
};

// Only rewrite public, versioned delivery files at render time. Keep CMS
// references and upload/validation endpoints on their original origins.
export function publicMediaUrl(url: string): string {
  if (!url.startsWith(currentOrigin + "/") || /[?#]/.test(url)) return url;
  const path = url.slice(currentOrigin.length);
  if (!/^\/(media\/v1|consultation-section|hero-videos)\//.test(path)) return url;
  return "https://media.axisdesigns-studio.com" + path;
}

export function optimizedMediaUrl(url: string | undefined): string {
  if (!url) return "";
  for (const origin of [formerOrigin, currentOrigin]) {
    if (!url.startsWith(`${origin}/`)) continue;
    try {
      const ready = media[decodeURI(url.slice(origin.length))];
      return ready ? "https://media.axisdesigns-studio.com" + ready : publicMediaUrl(url);
    } catch {
      return url;
    }
  }
  return url;
}

export function consultationImageUrl(url: string): string {
  const prefix = formerOrigin + "/consultation-section/";
  return url?.startsWith(prefix) ? currentOrigin + url.slice(formerOrigin.length) : url;
}
