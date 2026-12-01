import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import "./globals.css";
import { indexingAllowed, siteConfig } from "@/data/site";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "KRD Ventures | Procurement, Logistics & Supply Solutions",
    template: "%s | KRD Ventures",
  },
  description: siteConfig.description,
  // "./" makes every page canonical to its own URL (resolved against metadataBase).
  alternates: { canonical: "./" },
  openGraph: {
    type: "website",
    siteName: siteConfig.name,
    title: "KRD Ventures | Procurement, Logistics & Supply Solutions",
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: "KRD Ventures | Procurement, Logistics & Supply Solutions",
    description: siteConfig.description,
  },
  robots: indexingAllowed ? { index: true, follow: true } : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${manrope.variable} ${inter.variable}`}
    >
      <body className="font-body antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-brand-navy focus:text-white focus:px-4 focus:py-2 focus:rounded-sm"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
