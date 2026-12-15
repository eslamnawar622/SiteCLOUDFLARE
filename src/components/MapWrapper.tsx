"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

const BranchAtlas = dynamic(() => import("@/components/atlas/BranchAtlas"), {
  loading: () => <div className="min-h-[480px]" aria-hidden="true" />,
  ssr: false,
});

export default function MapWrapper() {
  const slot = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!slot.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setVisible(true);
      observer.disconnect();
    }, { rootMargin: "500px" });
    observer.observe(slot.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div id="branches-map" ref={slot} className="scroll-mt-24" style={{ minHeight: visible ? undefined : 480 }}>
      {visible && <BranchAtlas />}
    </div>
  );
}
