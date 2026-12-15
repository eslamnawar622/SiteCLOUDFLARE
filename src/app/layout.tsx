import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-seo";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import SocialSidebar from "@/components/shared/SocialSidebar";
import MotionProvider from "@/components/shared/MotionProvider";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { getSettings } from "@/lib/firestore/settings";

// عناوين — خط هندسي حاسم يتماشى مع شكل اللوجو المثلثي
const cairo = Cairo({
  variable: "--font-heading",
  subsets: ["arabic", "latin"],
  weight: ["600", "700", "800"],
});

// نصوص أساسية — خط نظيف واضح احترافي بديل عن الـ Arial الافتراضي
const plexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-body",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Axis Design Studio", template: "%s | Axis Design Studio" },
  description: "أكسيس ديزاين ستوديو للتصميم المعماري والداخلي وتنفيذ المشاريع وتصنيع الأثاث.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // جلب الإعدادات (اللوجو وغيره) من السيرفر عشان تظهر فورًا من غير فلاش
  const settings = await getSettings();

  return (
    <html
       lang="ar"
       dir="rtl"
       data-scroll-behavior="smooth"
       className={`${cairo.variable} ${plexSansArabic.variable} h-full antialiased`}
       suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col" suppressHydrationWarning>
        <ThemeProvider>
          <MotionProvider>
            <Navbar initialData={settings} />
            <SocialSidebar />
            <div className="flex-1">{children}</div>
            <Footer whatsappNumber={settings?.whatsappNumber} />
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}