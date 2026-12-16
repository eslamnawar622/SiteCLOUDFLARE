import type { Metadata } from "next";
import Link from "next/link";
import { catalogDetailPath } from "@/lib/site-seo";
import { buildWhatsAppLink } from "@/lib/whatsapp";

const title = "التصميم الداخلي والمعماري في السعودية | Axis Design Studio";
const description = "أكسيس ديزاين ستوديو للتصميم الداخلي والمعماري في السعودية. شاهد أعمالنا في الرياض والطائف وتواصل على واتساب لحجز استشارة.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  alternates: { canonical: "/saudi-arabia" },
  openGraph: { title, description, url: "/saudi-arabia", siteName: "Axis Design Studio", locale: "ar_SA" },
};

const projects = [
  { slug: "project-mrhb5skf", title: "تصميم داخلي لفيلا في الرياض" },
  { slug: "project-mrhbiver", title: "تصميم مجلس كلاسيكي في الطائف" },
];

export default function SaudiArabiaPage() {
  return (
    <main className="bg-surface px-6 py-14 md:px-12 md:py-20">
      <article className="mx-auto max-w-5xl">
        <header className="max-w-3xl">
          <p className="mb-3 font-semibold text-primary" lang="en">Axis Design Studio</p>
          <h1 className="text-3xl font-bold text-text-primary md:text-5xl">التصميم الداخلي والمعماري في السعودية</h1>
          <p className="mt-5 text-lg leading-relaxed text-text-secondary">
            تصمّم أكسيس ديزاين ستوديو الفلل والشقق والمجالس والمساحات التجارية في السعودية. نعمل معك من مراجعة المخطط إلى اختيار الخامات والأثاث وتحديد نطاق التنفيذ.
          </p>
          <a href={buildWhatsAppLink(undefined, "مرحبًا، أرغب في استشارة لمشروع في السعودية.")}
            className="mt-6 inline-block rounded-full bg-primary-dark px-5 py-3 font-semibold text-white hover:bg-primary-darker">
            تواصل معنا على واتساب السعودية
          </a>
        </header>

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-2xl font-bold text-text-primary">كيف نبدأ مشروعك؟</h2>
          <p className="mt-3 max-w-3xl leading-relaxed text-text-secondary">
            شاركنا اسم المدينة ونوع المشروع ومساحته وأي مخططات أو صور متوفرة. نراجع توزيع المساحات، ونناقش مستوى التفاصيل المطلوب في التصور ثلاثي الأبعاد، ونحدّد نطاق التشطيبات أو الأثاث حسب المشروع وموقعه.
          </p>
          <Link href="/services" className="mt-4 inline-block font-semibold text-primary underline underline-offset-4">تعرّف على خدمات التصميم والتشطيبات</Link>
        </section>

        <section className="mt-12 border-t border-border pt-8">
          <h2 className="text-2xl font-bold text-text-primary">من أعمالنا في السعودية</h2>
          <ul className="mt-4 space-y-3">
            {projects.map(project => (
              <li key={project.slug}>
                <Link href={catalogDetailPath("projects", project.slug)} className="font-semibold text-primary underline underline-offset-4">
                  {project.title}
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/#branches-map" className="mt-5 inline-block font-semibold text-primary underline underline-offset-4">شوف خريطة الفروع</Link>
        </section>
      </article>
    </main>
  );
}
