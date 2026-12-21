import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: { cpus: 1 },
  async redirects() {
    // Consolidate public pages only. Keep preview deployments, admin, API and assets independent.
    const pages = ["/", "/services", "/saudi-arabia", "/projects", "/projects/:slug", "/projects/category/:category", "/projects/:slug/rooms/:room", "/products", "/products/:slug"].map(source => ({
      source,
      has: [{ type: "host" as const, value: "axis-design-studio\\.vercel\\.app" }],
      destination: "https://www.axisdesigns-studio.com" + source,
      permanent: true,
    }));
    // Keep previously indexed and shared image URLs working after the move.
    return [
      ...pages,
      { source: "/portfolio/:name([a-f0-9]{20}(?:-sm)?[.]webp)", destination: "https://media.axisdesigns-studio.com/portfolio/:name", permanent: true },
      { source: "/media/:name([a-z-]+[.][a-f0-9]{12}[.](?:webp|jpg|mp4))", destination: "https://media.axisdesigns-studio.com/media/:name", permanent: true },
    ];
  },
  async headers() {
    return [{ source: "/:path*", headers: [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ] }, { source: "/admin/:path*", headers: [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "private, no-store" },
    ] }];
  },
  turbopack: {
    root: ".",
  },
  images: {
    // Cloudinary prepares derivatives and Cloudflare serves them without a Vercel transform.
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "media.axisdesigns-studio.com" },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev",
      },
      {
        protocol: "https",
        hostname: "pub-57b2de7eedaa4c00aa47337364c8cebd.r2.dev",
      },
    ],
  },
};

export default nextConfig;
