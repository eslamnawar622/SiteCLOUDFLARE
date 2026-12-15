import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-seo";
import HeroVideo from "@/components/home/HeroVideo";
import OffersSection from "@/components/home/OffersSection";
import ProjectsPreview from "@/components/home/ProjectsPreview";
import ProductsPreview from "@/components/home/ProductsPreview";
import ClientsSection from "@/components/home/ClientsSection";
import TeamSection from "@/components/home/TeamSection";
import ProcessSection from "@/components/home/ProcessSection";
import ConsultationSection from "@/components/home/ConsultationSection";
import MapWrapper from "@/components/MapWrapper";
import { getSettings } from "@/lib/firestore/settings";

export const metadata: Metadata = {
  title: { absolute: "Axis Design Studio | تصميم معماري وداخلي وأثاث" },
  alternates: { canonical: "/" },
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Axis Design Studio",
  alternateName: "أكسيس ديزاين ستوديو",
  url: siteUrl,
};

export const dynamic = "force-dynamic";

export default async function Home() {
  const settings = await getSettings(); // ← SSR أسرع!

  return (
    <main>
      <script type="application/ld+json">
        {JSON.stringify(websiteSchema)}
      </script>
      <HeroVideo initialData={settings} />
      <OffersSection />
      <ProjectsPreview />
      <ProductsPreview />
      <ClientsSection />
      <TeamSection />
      <ProcessSection />
      <ConsultationSection />
      <MapWrapper />
    </main>
  );
}