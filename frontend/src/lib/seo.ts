import type { Metadata } from "next";

import { getSiteUrl } from "@/lib/env";

export const SITE_NAME_BN = "ভ্রাতৃত্ব ফাউন্ডেশন";
export const SITE_NAME_EN = "Bhratritya Foundation";
// OG image preference: 1200x630 JPG/PNG (avoid WebP-only OG images for Facebook/WhatsApp crawlers).
export const DEFAULT_OG_IMAGE = "/images/og-default.jpg";

export function absoluteUrl(path: string): string {
  const site = getSiteUrl();
  if (path.startsWith("https://") || path.startsWith("http://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${site}${normalized}`;
}

export function buildMetadata(input: {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
}): Metadata {
  const canonical = absoluteUrl(input.path);
  const imageUrl = absoluteUrl(input.image || DEFAULT_OG_IMAGE);

  return {
    title: input.title,
    description: input.description,
    alternates: { canonical },
    robots: input.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: input.description,
      url: canonical,
      siteName: SITE_NAME_BN,
      locale: "bn_BD",
      type: input.type ?? "website",
      publishedTime: input.publishedTime,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: input.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
  };
}
