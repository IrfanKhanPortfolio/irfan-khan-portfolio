import type { Metadata, Viewport } from "next";
import "./globals.css";
import { DEFAULT_CONFIG } from "@/lib/defaults";
import { fetchSiteData } from "@/lib/data";
import { getServerClient } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#080B12" };

export async function generateMetadata(): Promise<Metadata> {
  const { config } = await fetchSiteData(getServerClient());
  const seo = config.seo ?? DEFAULT_CONFIG.seo;
  return {
    title: seo.title,
    description: seo.description,
    keywords: seo.keywords,
    alternates: seo.canonical ? { canonical: seo.canonical } : undefined,
    robots: seo.index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { title: seo.title, description: seo.description, type: "website", images: seo.ogImage ? [seo.ogImage] : undefined },
    twitter: { card: seo.ogImage ? "summary_large_image" : "summary", title: seo.title, description: seo.description },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
