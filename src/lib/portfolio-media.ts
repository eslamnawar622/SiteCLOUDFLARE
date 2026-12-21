const base = "https://media.axisdesigns-studio.com/portfolio/";

export function portfolioPhoto(key: string) {
  if (!/^[a-f0-9]{20}$/.test(key)) throw new Error("Invalid portfolio key");
  return base + key + ".webp";
}

export function portfolioThumbnail(src: string) {
  if (!src.startsWith(base) || !/^[a-f0-9]{20}\.webp$/.test(src.slice(base.length))) return null;
  return src.slice(0, -5) + "-sm.webp";
}
