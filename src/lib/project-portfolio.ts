import { cache } from "react";
import { getAllProjects, getProjectBySlug } from "./firestore/projects";
import { fromCMS, type Entry } from "./project-directory";
import { portfolioPhoto } from "./portfolio-media";
import portfolio from "./project-photos.json";

const imported: Entry[] = portfolio.map(p => {
  const labels: Record<string,string> = {};
  for (const {name,photos} of p.rooms) {
    for (const key of photos) labels[portfolioPhoto(key)] = name;
  }
  const gallery = Object.keys(labels);
  return {id:"drive-" + p.slug, slug:p.slug, category:p.category, title:p.title, location:p.location,
    type:p.category, description:p.description, mainImage:gallery[0], gallery, labels};
});

export const portfolioList = cache(async () => {
  const projects = (await getAllProjects()).map(fromCMS);
  const slugs = new Set(projects.map(p=>p.slug));
  return [...imported.filter(p=>!slugs.has(p.slug)),...projects];
});
export const portfolioDetail = cache(async (slug:string) => {
  const original = await getProjectBySlug(slug);
  const project = original ? fromCMS(original) : imported.find(item=>item.slug===slug);
  return project ? {project,original} : null;
});
