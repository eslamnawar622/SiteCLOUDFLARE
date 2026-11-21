// Optimized copies of existing media, keyed by the original CMS URL.
// A new CMS upload uses its own URL automatically; originals are untouched.
const media: Record<string, string> = {
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/hero-videos/1783537556077_video.mp4": "/media/hero-desktop.d07eb67aba07.mp4",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/hero-videos/1783537638337_video.mp4": "/media/hero-mobile.36b0bebe3a19.mp4",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/عروض/العروض-الحالية/1783834240274_video.mp4": "/media/offer.6428aff09051.mp4",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/hero-videos/posters/1783537573000_poster.jpg": "/media/hero-desktop-poster.eae8be3b747f.jpg",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/hero-videos/posters/1783537651876_poster.jpg": "/media/hero-mobile-poster.4df0c9a50411.jpg",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/عروض/العروض-الحالية/posters/1783834244743_poster_desktop.jpg": "/media/offer-desktop-poster.8f6ca32deecc.jpg",
  "https://pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev/عروض/العروض-الحالية/posters/1783834244829_poster_mobile.jpg": "/media/offer-mobile-poster.54c667c12cc2.jpg"
};

export function optimizedMediaUrl(url: string | undefined): string {
  return url ? media[url] || url : "";
}
