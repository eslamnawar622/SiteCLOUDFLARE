import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-seo";
import { buildWhatsAppLink, normalizeWhatsAppNumber } from "@/lib/whatsapp";
import HeroVideo from "@/components/home/HeroVideo";
import OffersSection from "@/components/home/OffersSection";
import ProjectsPreview from "@/components/home/ProjectsPreview";
import ProductsPreview from "@/components/home/ProductsPreview";
import ClientsSection from "@/components/home/ClientsSection";
import TeamSection from "@/components/home/TeamSection";
import ProcessSection from "@/components/home/ProcessSection";
import ConsultationSection from "@/components/home/ConsultationSection";
import MapWrapper from "@/components/MapWrapper";
import { getPublicSettings } from "@/lib/public-settings";

const title = "Axis Design Studio | الموقع الرسمي";
const mohamedProfile = "https://eg.linkedin.com/in/mohamed-nawar-53b822399";
const description = "الموقع الرسمي لـ Axis Design Studio، المعروف باسم Axis Studio أو أكسيس ستوديو. تصميم داخلي ومعماري في السعودية والخليج. تصفّح المشاريع واحجز استشارة.";
const alternateNames = [
  "Axis Studio",
  "أكسيس ديزاين ستوديو",
  "Axis Design",
  "أكسيس ستوديو",
  "أكسيس ديزاين",
  "AxisDesignStudio",
  "AxisStudio",
  "AxisDesign",
  "Axis Design Studio Saudi Arabia",
  "Axis Design Studio KSA",
  "Axis Studio Saudi Arabia",
  "Axis Studio KSA",
  "ستوديو أكسيس",
  "استوديو أكسيس",
  "استوديو أكسيس للتصميم",
  "أكسيس للتصميم",
  "أكسيس للتصميم الداخلي",
  "أكسيس ديزاين ستوديو السعودية",
  "أكسيس ستوديو السعودية",
  "أكسيس ديزاين السعودية",
];

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", siteName: "Axis Design Studio" },
};

const siteSchema = (whatsappNumber?: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Axis Design Studio",
      alternateName: alternateNames,
      url: siteUrl,
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/#webpage`,
      url: `${siteUrl}/`,
      name: title,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      about: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Axis Design Studio",
      alternateName: alternateNames,
      url: siteUrl,
      logo: `${siteUrl}/icon.png`,
      areaServed: ["Saudi Arabia", "United Arab Emirates", "Egypt", "Lebanon", "Syria"].map(name => ({
        "@type": "Country", name,
      })),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        telephone: `+${normalizeWhatsAppNumber(whatsappNumber)}`,
        url: buildWhatsAppLink(whatsappNumber),
      },
      sameAs: [
        "https://www.facebook.com/Architecture.decoration.design/",
        "https://www.behance.net/axisdesignstudio2025",
        "https://www.instagram.com/axis_design_studio1",
        "https://www.facebook.com/profile.php?id=61584180538512",
      ],
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}/#mohamed-nawar`,
      name: "Mohamed Nawar",
      alternateName: "محمد نوار",
      affiliation: { "@id": `${siteUrl}/#organization` },
      sameAs: [mohamedProfile],
    },
  ],
});

// Admin saves invalidate this page immediately. Expiry also covers interrupted saves.
export const revalidate = 300;

export default async function Home() {
  const settings = await getPublicSettings();

  return (
    <main>
      <script type="application/ld+json">
        {JSON.stringify(siteSchema(settings?.whatsappNumber))}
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
