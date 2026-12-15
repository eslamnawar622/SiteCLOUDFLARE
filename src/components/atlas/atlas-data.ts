import type { MapData } from "@/types/map";
import type { Project } from "@/types/project";
import locations from "./locations.json";

type Point = [longitude: number, latitude: number];
type Polygons = Point[][][];
export type AtlasGeography = {
  regions: Record<string, { name: string; center: Point; polygons: Polygons }[]>;
  world: [string, Polygons][];
};
export type AtlasCounts = Record<string, Record<string, number>>;
export const illustrativeSaudiCounts: AtlasCounts[string] = {
  "منطقة الرياض": 136,
  "منطقة مكة المكرمة": 118,
  "المنطقة الشرقية": 93,
  "منطقة عسير": 69,
  "منطقة المدينة المنورة": 56,
  "منطقة القصيم": 45,
  "منطقة جازان": 38,
  "منطقة تبوك": 32,
  "منطقة حائل": 26,
  "منطقة نجران": 22,
  "منطقة الجوف": 17,
  "منطقة الباحة": 14,
  "منطقة الحدود الشمالية": 11,
};

export type AtlasOffice = { code: string; region: string; city: string; name: string; title: string; location: Point };
type Place = { code: string; region: string; city: string };

const countryNames: Record<string, string> = {
  SAU: "السعودية", EGY: "مصر", ARE: "الإمارات", LBN: "لبنان", SYR: "سوريا",
  BHR: "البحرين", IRQ: "العراق", IRN: "إيران", JOR: "الأردن", KWT: "الكويت",
  LBY: "ليبيا", OMN: "عمان", PAK: "باكستان", QAT: "قطر", SDN: "السودان", YEM: "اليمن",
};

const cityAnchors: { place: Place; coordinates: Point }[] = [
  { place: { code: "SAU", region: "منطقة الرياض", city: "الرياض" }, coordinates: [46.6753, 24.7136] },
  { place: { code: "SAU", region: "منطقة المدينة المنورة", city: "المدينة المنورة" }, coordinates: [39.5692, 24.5247] },
  { place: { code: "EGY", region: "الإسكندرية", city: "الإسكندرية" }, coordinates: [29.9187, 31.2001] },
];

function normalize(value: string) {
  return value.trim().replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[\u064b-\u065fـ]/g, "").replace(/\s+/g, " ");
}

function resolveLocation(value: string): Place | undefined {
  const parts = new Set(value.split(/[-–—/،,|]+/u).map(normalize).filter(Boolean));
  const codes = Object.entries(countryNames).filter(([code, name]) => parts.has(normalize(name)) || parts.has(code)).map(([code]) => code);
  if (parts.has(normalize("المملكة العربية السعودية"))) codes.push("SAU");
  const candidates: (Place & { score: number })[] = [];
  for (const [code, regions] of Object.entries(locations)) {
    if (codes.length && !codes.includes(code)) continue;
    for (const [region, cities] of Object.entries(regions)) {
      const regionFound = parts.has(normalize(region)) || parts.has(normalize(region.replace(/^منطقة\s+/u, "")));
      const city = cities.find(name => parts.has(normalize(name)));
      if (city || regionFound) candidates.push({ code, region, city: city ?? "", score: (city ? 2 : 0) + (regionFound ? 1 : 0) });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  if (candidates.length && candidates[0].score !== candidates[1]?.score) return candidates[0];
  return codes.length === 1 ? { code: codes[0], region: "", city: "" } : undefined;
}

export function mapProjectCounts(projects: Pick<Project, "location">[]): AtlasCounts {
  const counts: AtlasCounts = {};
  for (const { location } of projects) {
    const place = resolveLocation(location ?? "");
    if (!place || (!place.region && place.code in locations)) continue;
    const regions = counts[place.code] ??= {};
    regions[place.region] = (regions[place.region] ?? 0) + 1;
  }
  return counts;
}

function inRing([x, y]: Point, ring: Point[]) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[i], [bx, by] = ring[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) inside = !inside;
  }
  return inside;
}

function inPolygons(point: Point, polygons: Polygons) {
  return polygons.some(([outer, ...holes]) => inRing(point, outer) && !holes.some(ring => inRing(point, ring)));
}

function locationFromPoint(point: Point, geography: AtlasGeography): Place | undefined {
  const match = geography.world.find(([code, polygons]) => code in countryNames && inPolygons(point, polygons));
  if (!match) return undefined;
  const [code] = match;
  const region = geography.regions[code]?.find(area => inPolygons(point, area.polygons));
  return { code, region: region?.name ?? "", city: "" };
}

export function mapOffices(data: MapData, geography: AtlasGeography): AtlasOffice[] {
  const main = data.mainOffice;
  const entries = [main, ...data.offices];
  return entries.flatMap(office => {
    const point: Point = [office.lng, office.lat];
    if (!point.every(Number.isFinite) || Math.abs(point[0]) > 180 || Math.abs(point[1]) > 90) return [];
    const declared = resolveLocation([office.city, "region" in office ? office.region : ""].join(" - "));
    const match = cityAnchors.find(({ place, coordinates }) =>
      declared?.city === place.city && declared.code === place.code ||
      (!declared?.city && (!declared?.code || declared.code === place.code) &&
        Math.hypot(point[0] - coordinates[0], point[1] - coordinates[1]) < .08),
    );
    const place = match?.place ?? declared ?? locationFromPoint(point, geography);
    if (!place || !(office.name || office.city)) return [];
    if (office === main && !office.city && !office.address && !office.phone) return [];
    const city = place.city || office.city?.trim() || office.name;
    return [{ ...place, city, name: `فرع ${city}`, title: office.name || city, location: match?.coordinates ?? point }];
  });
}
