import { displayImage } from "@/lib/image-delivery";
import { searchPreview } from "@/lib/search-preview";
import type { Metadata } from "next";
import Image from "@/components/shared/PreparedImage";
import Link from "next/link";
import { catalogDetailPath, siteUrl } from "@/lib/site-seo";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const path = "/saudi-arabia";
const pageName = "التصميم الداخلي والمعماري في السعودية";
const title = `${pageName} | Axis Design Studio`;
const description = "شاهد مشاريع Axis Design Studio في السعودية، من شقق جدة وفيلا الرياض إلى مجلس الطائف ومقهى بالأحساء. تواصل مع أكسيس ديزاين ستوديو لحجز استشارة.";
const portfolioMedia = "https://pub-124da0c9ee7845b49bf1ebf0011f3830.r2.dev/null";

const cover = `${portfolioMedia}/1783842344257-2.jpg`;
export const metadata: Metadata = searchPreview(
  path, title, description, cover, "تصميم داخلي لفيلا من أعمال أكسيس في الرياض", "ar_SA",
);

const projects = [
  { slug: "project-mrhb5skf", city: "الرياض", title: "تصميم داخلي لفيلا", image: "1783842342968-1.jpg" },
  { slug: "project-mrhbiver", city: "الطائف", title: "تصميم مجلس كلاسيكي", image: "1783843017877-1.jpg" },
];

const breadcrumbs = [
  { name: "الرئيسية", path: "/" },
  { name: "خدمات السعودية", path },
];
const url = new URL(path, siteUrl).href;
const breadcrumbId = `${url}#breadcrumb`;
const pageSchema = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: pageName,
      url,
      description,
      inLanguage: "ar-SA",
      image: displayImage(cover),
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": breadcrumbId },
      mentions: projects.map(project => ({
        "@type": "CreativeWork",
        "@id": siteUrl + catalogDetailPath("projects", project.slug) + "#item",
        name: project.title,
        url: siteUrl + catalogDetailPath("projects", project.slug),
        contentLocation: { "@type": "City", name: project.city },
      })),
      mainEntity: {
        "@type": "Service",
        name: pageName,
        areaServed: { "@type": "Country", name: "السعودية" },
        provider: { "@type": "Organization", "@id": siteUrl + "/#organization", name: "Axis Design Studio" },
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: breadcrumbs.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: new URL(crumb.path, siteUrl).href,
      })),
    },
  ],
};

export default function SaudiArabiaPage() {
  return (
    <main className="bg-surface-raised px-6 py-10 md:px-12 md:py-16">
      <script type="application/ld+json">{JSON.stringify(pageSchema)}</script>
      <article className="mx-auto max-w-6xl">
        <nav aria-label="مسار الصفحة" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
            <li><Link href={breadcrumbs[0].path} className="text-primary underline underline-offset-4">{breadcrumbs[0].name}</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">{breadcrumbs[1].name}</li>
          </ol>
        </nav>
        <header className="grid items-center gap-8 md:grid-cols-[.9fr_1.1fr] md:gap-12">
          <div>
            <h1 className="text-balance text-3xl font-bold leading-tight text-text-primary lg:text-5xl">
              {pageName}
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-text-secondary">
              تصمّم أكسيس ديزاين ستوديو الفلل والشقق والمجالس والمساحات التجارية في السعودية. نساعدك في توزيع المساحات واختيار الخامات والأثاث.
            </p>
            <a href={buildWhatsAppLink(undefined, "مرحبًا، أرغب في استشارة لمشروع في السعودية.")}
              className="mt-6 inline-block rounded-full bg-primary-dark px-5 py-3 font-semibold text-white hover:bg-primary-darker">
              تواصل معنا على واتساب السعودية
            </a>
          </div>
          <figure className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface">
            <Image src={cover} alt="تصميم داخلي لفيلا من أعمال أكسيس في الرياض"
              fill sizes="(min-width: 1280px) 600px, (min-width: 768px) 52vw, 100vw"
              fetchPriority="high" className="object-cover" />
          </figure>
        </header>

        <section className="mt-14 md:mt-20">
          <h2 className="text-2xl font-bold text-text-primary">من أعمالنا في السعودية</h2>
          <p className="mt-4 max-w-3xl leading-8 text-text-secondary">
            استكشف توزيع الغرف في{" "}
            <Link href="/projects/jeddah-apartment" className="text-primary underline underline-offset-4">شقة جدة</Link>
            {" "}و<Link href="/projects/khadija-jeddah" className="text-primary underline underline-offset-4">شقة خديجة</Link>
            ، أو اطّلع على تصميم{" "}
            <Link href="/projects/ray-cafe" className="text-primary underline underline-offset-4">ري كافيه بالأحساء</Link>.
          </p>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2">
            {projects.map(project => (
              <li key={project.slug}>
                <Link href={catalogDetailPath("projects", project.slug)}
                  className="group block overflow-hidden rounded-2xl border border-border bg-surface-raised hover:border-primary">
                  <div className="relative aspect-[16/10] bg-surface">
                    <Image src={`${portfolioMedia}/${project.image}`} alt="" fill
                      sizes="(min-width: 1280px) 560px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover motion-safe:transition-transform motion-safe:group-hover:scale-105" />
                  </div>
                  <div className="px-5 pb-5 pt-4">
                    <span className="text-sm font-semibold text-primary">{project.city}</span>
                    <h3 className="mt-1 text-xl font-bold text-text-primary">{project.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-2xl font-bold text-text-primary">كيف نبدأ مشروعك؟</h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-text-secondary">
            شاركنا اسم المدينة ونوع المشروع ومساحته، وأي مخططات أو صور متوفرة. نراجعها معك ونحدّد الخطوة الأولى ونطاق التنفيذ.
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-3 font-semibold text-primary">
            <Link href="/services" className="underline underline-offset-4">خدمات التصميم والتشطيبات</Link>
            <Link href="/#branches-map" className="underline underline-offset-4">شوف خريطة الفروع</Link>
          </div>
        </section>
      </article>
    </main>
  );
}
