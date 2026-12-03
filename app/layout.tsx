import type { Metadata, Viewport } from "next";
import copy from "@/data/copy.json";
import "./globals.css";

// On Vercel the production domain is known at build time; locally fall back to the dev server.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3123";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: `${copy.signTitle}`,
  description: copy.signSub,
  // A private itinerary with a home address on it: keep it out of search engines.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
  openGraph: {
    title: copy.signTitle,
    description: copy.signSub,
    type: "website",
    images: [{ url: copy.hero.still ?? copy.hero.src, alt: copy.hero.alt }],
  },
  twitter: { card: "summary_large_image", title: copy.signTitle, description: copy.signSub },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1a1a1a",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
