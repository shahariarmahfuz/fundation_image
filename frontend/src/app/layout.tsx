import type { Metadata } from "next";
import { Noto_Sans_Bengali } from "next/font/google";
import type { ReactNode } from "react";

import { JsonLd } from "@/components/seo/JsonLd";
import { getAssetAvailability } from "@/lib/assets";
import { getSiteUrl } from "@/lib/env";
import { DEFAULT_OG_IMAGE, SITE_NAME_BN, SITE_NAME_EN, absoluteUrl } from "@/lib/seo";
import "./globals.css";

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  weight: ["400", "700"],
  variable: "--font-noto-bengali",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${SITE_NAME_BN} — মানবতার সেবায়, স্বচ্ছতার সাথে`,
    template: `%s | ${SITE_NAME_BN}`,
  },
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশন বাংলাদেশের একটি মানবিক ও কল্যাণমূলক সংস্থা। স্বচ্ছ আয়-ব্যয় খাতা, যাচাইকৃত অনুদান এবং মাঠপর্যায়ের সেবা প্রতিবেদন।",
  openGraph: {
    siteName: SITE_NAME_BN,
    locale: "bn_BD",
    type: "website",
    images: [
      {
        url: absoluteUrl(DEFAULT_OG_IMAGE),
        width: 1200,
        height: 630,
        alt: SITE_NAME_BN,
      },
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const { hasBornomalaRegular, hasBornomalaBold } = getAssetAvailability();
  const siteUrl = getSiteUrl();

  return (
    <html lang="bn" className={notoSansBengali.variable}>
      <head>
        {hasBornomalaRegular && (
          <link
            rel="preload"
            href="/fonts/Bornomala-Regular.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        )}
        {hasBornomalaBold && (
          <link
            rel="preload"
            href="/fonts/Bornomala-Bold.woff2"
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        )}
      </head>
      <body className="min-h-screen bg-[#F7F8F7] text-[#141917] antialiased">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "NGO",
            name: SITE_NAME_BN,
            alternateName: SITE_NAME_EN,
            url: siteUrl,
            logo: absoluteUrl("/images/logo.png"),
            description:
              "বাংলাদেশভিত্তিক মানবিক কল্যাণ ও স্বেচ্ছাসেবী ফাউন্ডেশন।",
            address: {
              "@type": "PostalAddress",
              addressLocality: "Dhaka",
              addressCountry: "BD",
            },
          }}
        />
        {children}
      </body>
    </html>
  );
}
