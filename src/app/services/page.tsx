import { searchPreview } from "@/lib/search-preview";
import type { Metadata } from "next";
import { jsonLd, siteUrl } from "@/lib/site-seo";
import Link from "next/link";

export const metadata: Metadata = searchPreview(
  "/services", "مكتب تصميم داخلي ومعماري في الإسكندرية",
  "تعرّف على خدمات أكسيس ديزاين ستوديو في السعودية ومصر، من المخططات المعمارية والتصميم الداخلي ثلاثي الأبعاد إلى التشطيبات وتصنيع الأثاث.",
  "https://media.axisdesigns-studio.com/media/hero-desktop-poster.eae8be3b747f.jpg", "تصميم داخلي من أعمال أكسيس ديزاين ستوديو",
);

const services = [
  {
    title: "التصميم الداخلي والديكور",
    description: "تصميم داخلي للفلل والمجالس والمطاعم والمكاتب. بنراجع استخدام كل مساحة وتوزيع الأثاث والإضاءة والخامات، ونوضح الشكل المقترح بتصوّر ثلاثي الأبعاد.",
  },
  {
    title: "التصميم والمخططات المعمارية",
    description: "تطوير المخططات وتوزيع الفراغات بما يناسب احتياجات المشروع. لو عندك مخطط قائم، اعرضه علينا في الاستشارة عشان نحدد نقاط التعديل وأولويات التصميم.",
  },
  {
    title: "التنفيذ والتشطيبات",
    description: "تحويل التصميم المعتمد إلى أعمال تنفيذ وتشطيب. بنناقش الخامات ونطاق التنفيذ المناسب في الاستشارة حسب نوع المشروع وموقعه.",
  },
  {
    title: "تصميم وتصنيع الأثاث",
    description: "اختيار أو تصميم قطع أثاث تناسب مقاسات المكان واستخدامه. تقدر تشوف نماذج الأثاث المعروضة أو تسأل عن قطعة بمقاسات وخامات مختلفة.",
    productLink: true,
  },
];

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-surface px-6 py-14 md:px-12 md:py-20">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd({
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: "خدمات التصميم الداخلي والمعماري",
        itemListElement: services.map((service, index) => ({
          "@type": "ListItem",
          position: index + 1,
          item: {
            "@type": "Service",
            name: service.title,
            description: service.description,
            provider: { "@id": siteUrl + "/#organization", "@type": "Organization", name: "Axis Design Studio" },
            areaServed: ["السعودية", "مصر"],
          },
        })),
      }) }} />
      <div className="mx-auto max-w-6xl">
        <header className="max-w-3xl">
          <h1 className="text-3xl font-bold text-text-primary md:text-5xl">
            خدمات التصميم الداخلي والمعماري
          </h1>
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">
            أكسيس ديزاين ستوديو مكتب تصميم في الإسكندرية، بنقدّم خدمات تصميم في مصر والسعودية.
            تعرّف على الخدمة المناسبة لمشروعك، من وضع المخطط لحد التشطيبات والأثاث.
          </p>
        </header>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {services.map(service => (
            <section key={service.title} className="rounded-2xl border border-border bg-surface-raised p-6">
              <h2 className="text-2xl font-semibold text-text-primary">{service.title}</h2>
              <p className="mt-3 leading-relaxed text-text-secondary">{service.description}</p>
              {service.productLink && (
                <Link href="/products" className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">
                  تصفّح الأثاث والديكور
                </Link>
              )}
            </section>
          ))}
        </div>

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-2xl font-semibold text-text-primary">ابدأ بمشروعك</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-text-secondary">
            حدّد نوع المساحة والمدينة والخدمة اللي محتاجها. لو معاك مخطط أو مقاسات،
            جهّزها عشان نقدر نناقش معاك الخطوة الأولى في الاستشارة.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/#consultation" className="rounded-full bg-primary-dark px-5 py-3 font-semibold text-white hover:bg-primary-darker">
              احجز استشارة عن مشروعك
            </Link>
            <Link href="/projects" className="font-semibold text-primary underline underline-offset-4">
              شوف مشاريع AXIS
            </Link>
            <Link href="/saudi-arabia" className="font-semibold text-primary underline underline-offset-4">
              التصميم الداخلي والمعماري في السعودية
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
