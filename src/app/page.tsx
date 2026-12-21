import { preconnect } from "react-dom";
import { searchPreview } from "@/lib/search-preview";
import { optimizedMediaUrl } from "@/lib/optimized-media";
import { socialProfiles } from "@/lib/social-profiles";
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

const title = "Axis Design Studio | تصميم داخلي ومعماري في السعودية ومصر";
const mohamedProfile = "https://eg.linkedin.com/in/mohamed-nawar-53b822399";
const description = "الموقع الرسمي لـ Axis Design Studio في السعودية ومصر. شاهد تصميم فيلا بالرياض ومجلس بالطائف ومطعم بمكة المكرمة، واحجز استشارة للتصميم الداخلي والتنفيذ وتصنيع الأثاث.";
const alternateNames = ["أكسيس ديزاين ستوديو", "Axis Studio", "أكسيس ستوديو"];

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const poster = optimizedMediaUrl(settings?.heroDesktopMedia?.posterUrlDesktop || settings?.heroDesktopPosterUrl);
  return searchPreview("/", title, description, poster || "/icon.png", "Axis Design Studio | أكسيس ديزاين ستوديو", "ar_SA");
}

const siteSchema = (whatsappNumber?: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}/#website`,
      name: "Axis Design Studio",
      alternateName: alternateNames,
      url: siteUrl,
      inLanguage: "ar",
      publisher: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "WebPage",
      "@id": `${siteUrl}/#webpage`,
      url: `${siteUrl}/`,
      name: title,
      description,
      isPartOf: { "@id": `${siteUrl}/#website` },
      inLanguage: "ar",
      about: { "@id": `${siteUrl}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${siteUrl}/#organization`,
      name: "Axis Design Studio",
      alternateName: alternateNames,
      url: siteUrl,
      description: "أكسيس ديزاين ستوديو مكتب تصميم داخلي ومعماري في الإسكندرية يقدم خدمات التصميم والتنفيذ وتصنيع الأثاث في السعودية ومصر.",
      logo: {
        "@type": "ImageObject",
        url: `${siteUrl}/icon.png`,
        width: 192,
        height: 192,
      },
      address: { "@type": "PostalAddress", addressLocality: "الإسكندرية", addressCountry: "EG" },
      areaServed: ["Saudi Arabia", "Egypt", "United Arab Emirates", "Lebanon", "Syria"].map(name => ({
        "@type": "Country", name,
      })),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        availableLanguage: "ar",
        telephone: `+${normalizeWhatsAppNumber(whatsappNumber)}`,
        url: buildWhatsAppLink(whatsappNumber),
      },
      sameAs: Object.values(socialProfiles),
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
  preconnect("https://media.axisdesigns-studio.com");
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
