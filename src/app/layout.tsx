import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight, JetBrains_Mono, Manrope } from "next/font/google";
import { getContent } from "@/lib/content/repo";
import { plainText, siteUrl } from "@/lib/utils";
import "./globals.css";

// Fonts are downloaded at build time and self-hosted by Next.js (no runtime
// requests to Google). The public site uses the serif for headlines and
// Manrope for everything else (both preloaded); Inter Tight and the mono
// face are only used inside /admin and load on demand.
const display = Inter_Tight({ subsets: ["latin"], variable: "--font-display-family", display: "swap", preload: false });
const sans = Manrope({ subsets: ["latin"], variable: "--font-sans-family", display: "swap" });
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif-family",
  display: "swap",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono-family", display: "swap", preload: false });

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getContent();
  const title = plainText(settings.seoTitle) || settings.businessName;
  // Uploaded in Admin → Business details, or the built-in default.
  const shareImage = settings.shareImage.src
    ? { url: settings.shareImage.src, alt: settings.shareImage.alt || title }
    : { url: "/brand/share-default.png", width: 1200, height: 630, alt: title };
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: title, template: `%s · ${settings.businessName}` },
    description: settings.seoDescription,
    applicationName: settings.businessName,
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: settings.businessName,
      title,
      description: settings.seoDescription,
      url: "/",
      images: [shareImage],
    },
    twitter: { card: "summary_large_image", title, description: settings.seoDescription, images: [shareImage.url] },
  };
}

export const viewport: Viewport = {
  themeColor: "#efebe2",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
