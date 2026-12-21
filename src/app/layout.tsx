import type { Metadata } from "next";
import { siteUrl } from "@/lib/site-seo";
import "@fontsource/cairo/600.css";
import "@fontsource/cairo/700.css";
import "@fontsource/cairo/800.css";
import "@fontsource/ibm-plex-sans-arabic/400.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "./globals.css";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";
import SocialSidebar from "@/components/shared/SocialSidebar";
import MotionProvider from "@/components/shared/MotionProvider";
import { ThemeProvider } from "@/components/shared/ThemeProvider";
import { getPublicSettings } from "@/lib/public-settings";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: {
    icon: [
      { url: "/icon.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
    ],
    apple: "/icon.png",
  },
  title: { default: "Axis Design Studio", template: "%s | Axis Design Studio" },
  description: "أكسيس ديزاين ستوديو للتصميم المعماري والداخلي وتنفيذ المشاريع وتصنيع الأثاث.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // جلب الإعدادات (اللوجو وغيره) من السيرفر عشان تظهر فورًا من غير فلاش
  const settings = await getPublicSettings();

  return (
    <html
       lang="ar"
       dir="rtl"
       data-scroll-behavior="smooth"
       className="h-full antialiased"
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