"use client";

import { useEffect, useRef, useState } from "react";
import { getMapData } from "@/lib/firestore/map";
import { getAllProjects } from "@/lib/firestore/projects";
import { illustrativeSaudiCounts, mapOffices, mapProjectCounts, type AtlasGeography } from "./atlas-data";
import { mountAtlas } from "./atlas-engine";
import "./atlas.css";

export default function BranchAtlas() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "partial" | "error">("loading");

  useEffect(() => {
    const container = root.current;
    if (!container) return;
    const target = container;
    const request = new AbortController();
    let unmount: (() => void) | undefined;

    async function load() {
      const [map, projects, geography] = await Promise.allSettled([
        getMapData(),
        getAllProjects(),
        fetch("/axis-atlas-geography.json", { signal: request.signal }).then(response => {
          if (!response.ok) throw new Error("Atlas geography unavailable");
          return response.json() as Promise<AtlasGeography>;
        }),
      ]);
      if (request.signal.aborted) return;
      if (geography.status === "rejected") {
        setStatus("error");
        return;
      }

      const publishedCounts = projects.status === "fulfilled" ? mapProjectCounts(projects.value) : {};
      unmount = mountAtlas(
        target,
        geography.value,
        map.status === "fulfilled" ? mapOffices(map.value, geography.value) : [],
        { ...publishedCounts, SAU: illustrativeSaudiCounts },
      );
      setStatus(map.status === "fulfilled" && projects.status === "fulfilled" ? "ready" : "partial");
      if (location.hash === "#branches-map") {
        requestAnimationFrame(() => {
          if (!request.signal.aborted && location.hash === "#branches-map") {
            document.getElementById("branches-map")?.scrollIntoView({ behavior: "instant", block: "start" });
          }
        });
      }
    }
    void load();
    return () => {
      request.abort();
      unmount?.();
    };
  }, []);

  return (
    <section className="axis-atlas" ref={root} aria-labelledby="axis-atlas-heading">
      <h2 id="axis-atlas-heading">فروع ومشاريع أكسيس</h2>
      <p className="atlas-intro">اسحب الخريطة للتنقّل، وكبّر أو صغّر بعجلة الماوس أو بصباعين.</p>
      <p className="atlas-note" id="axis-atlas-count-note">ألوان مناطق السعودية مبنية على أرقام افتراضية للتوضيح.</p>
      <div className="atlas-frame">
        <nav className="map-toolbar" aria-label="التنقل على الخريطة">
          <div className="trails">
            <button type="button" data-atlas="back" hidden>↗ كل الدول</button>
            <button type="button" data-atlas="up" hidden />
            <strong data-atlas="map-title" aria-live="polite">السعودية</strong>
          </div>
        </nav>
        <div className="plot" data-atlas="map-plot" tabIndex={0} role="group" aria-label="الخريطة التفاعلية. استخدم الأسهم للتنقل وعلامة زائد أو ناقص للتكبير والتصغير.">
          <canvas width={1520} height={830} aria-hidden="true" />
          <span className="north" aria-hidden="true">↑ شمال</span>
          <div className="marks" data-atlas="labels" role="group" aria-label="الأماكن على الخريطة" />
          <div className="marks" data-atlas="pins" role="group" aria-label="علامات الفروع" />
          {status === "loading" && <p className="atlas-status" role="status">جاري تحميل الخريطة…</p>}
          {status === "error" && <p className="atlas-status" role="status">تعذّر تحميل الخريطة.</p>}
        </div>
        <div className="legend" data-atlas="project-legend" role="group" aria-label="دليل ألوان الخريطة" aria-describedby="axis-atlas-count-note" />
      </div>
      {status === "partial" && <p className="atlas-credit" role="status">بعض بيانات الخريطة غير متاحة حاليًا.</p>}
      <p className="atlas-credit"><a href="https://www.naturalearthdata.com/">Natural Earth</a> · <a href="https://www.geoboundaries.org/countryDownloads">geoBoundaries CC BY 4.0</a></p>
      {/* The site icon is the same AXIS artwork used in the approved atlas preview. */}
      <span data-atlas="branch-logo" data-src="/icon.png" hidden />
    </section>
  );
}
