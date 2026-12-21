import type { Project } from "@/types/project";
import { catalogDetailPath } from "./site-seo";

export const categories = [
  ["residential", "سكني"], ["villas", "فلل وقصور"], ["commercial", "تجاري"],
  ["resorts", "منتجعات"], ["offices", "إداري"], ["individual", "مشاريع منفصلة"],
] as const;

export type Entry = Pick<Project, "id" | "slug" | "title" | "location" | "mainImage" | "gallery" | "galleryMedia" | "description" | "type"> & {
  category: string;
  labels: Record<string,string>;
};
export type Arrangement = Pick<Entry, "category" | "labels">;
export type Directory = Record<string, Arrangement>;

export function classify(project: Pick<Project,"type"|"title">) {
  const text = project.type + " " + project.title;
  if (/مجلس/.test(text) && !/شقة|فيلا/.test(text)) return "مشاريع منفصلة";
  if (/منتجع/.test(text)) return "منتجعات";
  if (/فيلا|فيلّا|فلل|قصر/.test(text)) return "فلل وقصور";
  if (/إداري|اداري|مكتب/.test(text)) return "إداري";
  if (/تجاري|مطعم|مقهى|كافيه|متجر/.test(text)) return "تجاري";
  if (/شقة|شقه|سكني/.test(text)) return "سكني";
  return "مشاريع منفصلة";
}

export function fromCMS(p: Project): Entry {
  const {id,slug,title,location,mainImage,galleryMedia,type} = p;
  return {id,slug,title,location,mainImage,galleryMedia,type,category:classify(p),labels:{},
    description:p.description || p.shortDescription || "",
    gallery:[...new Set([mainImage,...p.gallery].filter(Boolean))]};
}

export function arrange(project: Entry, saved?: Arrangement): Entry {
  if (!saved) return project;
  const labels = Object.fromEntries(project.gallery.map(src => [src, saved.labels[src] ?? project.labels[src] ?? ""]));
  return {...project,category:saved.category,labels};
}

export function rooms(project: Entry) {
  const groups = new Map<string,string[]>();
  if (!project.gallery.some(src => project.labels[src])) return [];
  for (const src of project.gallery) {
    const name = project.labels[src] || "صور أخرى";
    if (!groups.has(name)) groups.set(name, []);
    groups.get(name)!.push(src);
  }
  if (groups.size < 2) return [];
  return Array.from(groups, ([name,images]) => ({name,images}));
}

export const projectPath = (p: Entry) => catalogDetailPath("projects",p.slug);
export const roomPath = (p: Entry, name: string) => projectPath(p) + "/rooms/" + encodeURIComponent(name);
export const categoryKey = (name:string) => categories.find(pair => pair[1] === name)?.[0] ?? "custom-" + name;
export const categoryPath = (name:string) => "/projects/category/" + encodeURIComponent(categoryKey(name));
export function groupsOf(projects: Entry[]) {
  const names = new Set<string>([...categories.map(pair=>pair[1]),...projects.map(p=>p.category)]);
  return Array.from(names, name => ({name,items:projects.filter(p=>p.category===name)})).filter(g=>g.items.length);
}

export function validLabel(value: unknown): value is string {
  return typeof value === "string" && value.length <= 64 && /^[\p{L}\p{M}\p{N}][\p{L}\p{M}\p{N} ·،&()–-]*$/u.test(value) && value === value.trim();
}
