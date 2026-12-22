import { ArrowLeft, Heart } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActivityGallery } from "@/components/activities/ActivityGallery";
import { ImpactSummaryBox } from "@/components/activities/ImpactSummaryBox";
import { ShareButtons } from "@/components/activities/ShareButtons";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { fetchActivityBySlug } from "@/lib/api";
import { formatBnDate, pickActivityImage } from "@/lib/format";
import { SITE_NAME_BN, absoluteUrl, buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const activity = await fetchActivityBySlug(slug);
  if (!activity) {
    return buildMetadata({
      title: "কার্যক্রম পাওয়া যায়নি",
      description: "অনুরোধকৃত কার্যক্রমের প্রতিবেদন পাওয়া যায়নি।",
      path: `/activities/${slug}`,
      noIndex: true,
    });
  }

  // Prefer explicit 1200x630 JPG/PNG OG image over WebP-only images for social crawlers.
  const ogImg =
    activity.og_image_url ||
    pickActivityImage(
      `${activity.category_bn} ${activity.slug}`,
      activity.cover_image_url,
    );

  return buildMetadata({
    title: activity.title_bn,
    description: activity.summary_bn,
    path: `/activities/${activity.slug}`,
    image: ogImg,
    type: "article",
    publishedTime: activity.activity_date,
  });
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activity = await fetchActivityBySlug(slug);
  if (!activity) notFound();

  const cover = pickActivityImage(
    `${activity.category_bn} ${activity.slug}`,
    activity.cover_image_url,
  );
  const canonicalUrl = absoluteUrl(`/activities/${activity.slug}`);
  const paragraphs = activity.body_bn
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: activity.title_bn,
          alternativeHeadline: activity.title_en,
          description: activity.summary_bn,
          image: [absoluteUrl(activity.og_image_url || cover)],
          datePublished: activity.activity_date,
          dateModified: activity.updated_at,
          author: {
            "@type": "Organization",
            name: SITE_NAME_BN,
          },
          publisher: {
            "@type": "Organization",
            name: SITE_NAME_BN,
          },
          mainEntityOfPage: canonicalUrl,
        }}
      />

      <Link
        href="/activities"
        className="no-print inline-flex items-center gap-1.5 text-sm font-bold text-[#0B6B46] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        সকল কার্যক্রমে ফিরে যান
      </Link>

      <header className="space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <Badge variant="emerald">{activity.category_bn}</Badge>
          <span className="text-sm text-[#4B5550]">
            {formatBnDate(activity.activity_date)}
          </span>
        </div>
        <h1 className="text-2xl font-bold leading-snug text-[#141917] sm:text-4xl">
          {activity.title_bn}
        </h1>
        <p className="text-base leading-relaxed text-[#4B5550]">
          {activity.summary_bn}
        </p>
      </header>

      <figure className="overflow-hidden rounded-lg border border-[#D5DBD7] bg-[#EDF6F2]">
        <img
          src={cover}
          alt={activity.title_bn}
          className="aspect-[16/9] w-full object-cover"
        />
      </figure>

      <ImpactSummaryBox
        location={activity.location_bn}
        date={activity.activity_date}
        beneficiaryCount={activity.beneficiary_count}
        amountSpent={activity.amount_spent}
      />

      <div className="space-y-4 text-base leading-relaxed text-[#141917]">
        {paragraphs.map((p, idx) => (
          <p key={idx}>{p}</p>
        ))}
      </div>

      <ActivityGallery
        urls={Array.isArray(activity.gallery_urls) ? activity.gallery_urls : []}
        title={activity.title_bn}
      />

      <ShareButtons url={canonicalUrl} title={activity.title_bn} />

      <section className="no-print rounded-xl border border-[#0B6B46] bg-[#EDF6F2] p-6 text-center">
        <h2 className="text-xl font-bold text-[#141917]">এই কাজে অংশ নিন</h2>
        <p className="mx-auto mt-2 max-w-lg text-sm text-[#4B5550]">
          আপনার সামান্য সহযোগিতাও একটি অসহায় পরিবারের মুখে হাসি ফোটাতে পারে।
          {activity.fund_title_bn ? ` (${activity.fund_title_bn})` : ""}
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-3">
          <Link
            href={
              activity.fund_slug
                ? `/donate?fund=${encodeURIComponent(activity.fund_slug)}`
                : "/donate"
            }
            className={buttonClasses("primary", "lg")}
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            এখনই অনুদান দিন
          </Link>
          <Link href="/transparency" className={buttonClasses("outline", "lg")}>
            স্বচ্ছতা খাতা দেখুন
          </Link>
        </div>
      </section>
    </article>
  );
}
