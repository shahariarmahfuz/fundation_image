import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Toaster } from "sonner";

import { JsonLd } from "@/components/seo/JsonLd";
import { SITE_CONFIG } from "@/config/site";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_OG_IMAGE, absoluteUrl } from "@/lib/seo";
import "./globals.css";

const bornomala = localFont({
  src: [
    {
      path: "../../public/fonts/Bornomala-Regular.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../public/fonts/Bornomala-Bold.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-bornomala",
  display: "swap",
});

const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-ubuntu",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_CONFIG.nameBn} — ${SITE_CONFIG.taglineBn}`,
    template: `%s | ${SITE_CONFIG.nameBn}`,
  },
  description: SITE_CONFIG.descriptionBn,
  openGraph: {
    siteName: SITE_CONFIG.nameBn,
    locale: "bn_BD",
    type: "website",
    images: [
      {
        url: absoluteUrl(DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: SITE_CONFIG.nameBn,
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const siteUrl = getSiteUrl();

  return (
    <html lang="bn" className={`${bornomala.variable} ${ubuntu.variable}`}>
      <body className="min-h-screen bg-[#F8FAF9] text-[#17211E] antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "NGO",
            name: SITE_CONFIG.nameBn,
            alternateName: SITE_CONFIG.nameEn,
            url: siteUrl,
            logo: absoluteUrl("/images/logo.png"),
            description: SITE_CONFIG.descriptionBn,
            address: {
              "@type": "PostalAddress",
              addressLocality: "Sonargaon, Narayanganj",
              addressCountry: "BD",
            },
          }}
        />
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              fontFamily: "var(--font-bornomala), var(--font-ubuntu), sans-serif",
              borderColor: "#0B5D44",
              color: "#17211E",
            },
          }}
        />
      </body>
    </html>
  );
}
