import type { AtlasCounts, AtlasGeography, AtlasOffice } from "./atlas-data";

export function mountAtlas(
  root: HTMLElement,
  geography: AtlasGeography,
  offices: AtlasOffice[],
  totals: AtlasCounts,
): () => void;
