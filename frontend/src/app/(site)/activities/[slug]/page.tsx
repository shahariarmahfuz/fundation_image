import { ArrowLeft, Calendar, Coins, Heart, MapPin, ShieldCheck, UserCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActivityGallery } from "@/components/activities/ActivityGallery";
import { ShareButtons } from "@/components/activities/ShareButtons";
import { JsonLd } from "@/components/seo/JsonLd";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { SITE_CONFIG } from "@/config/site";
import { getActivityBySlug as getVerifiedActivityBySlug } from "@/data/activities";
import { fetchActivityBySlug } from "@/lib/api";
import { formatBdt, formatBnDate, formatBnNumber, formatTaka, pickActivityImage } from "@/lib/format";
import { absoluteUrl, buildMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const local = getVerifiedActivityBySlug(slug);
  if (local) {
    return buildMetadata({
      title: local.titleBn,
      description: local.summaryBn,
      path: `/activities/${local.slug}`,
      image: local.image,
      type: "article",
      publishedTime: local.isoDate,
    });
  }

  const remote = await fetchActivityBySlug(slug);
  if (!remote) {
    return buildMetadata({
      title: "উদ্যোগ পাওয়া যায়নি",
      description: "অনুরোধকৃত উদ্যোগের প্রতিবেদন পাওয়া যায়নি।",
      path: `/activities/${slug}`,
      noIndex: true,
    });
  }

  return buildMetadata({
    title: remote.title_bn,
    description: remote.summary_bn,
    path: `/activities/${remote.slug}`,
    image:
      remote.og_image_url ||
      pickActivityImage(`${remote.category_bn} ${remote.slug}`, remote.cover_image_url),
    type: "article",
    publishedTime: remote.activity_date,
  });
}

export default async function ActivityDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const local = getVerifiedActivityBySlug(slug);

  if (local) {
    const canonicalUrl = absoluteUrl(`/activities/${local.slug}`);
    return (
      <article className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: local.titleBn,
            description: local.summaryBn,
            image: [absoluteUrl(local.image)],
            datePublished: local.isoDate,
            author: { "@type": "Organization", name: SITE_CONFIG.nameBn },
            publisher: { "@type": "Organization", name: SITE_CONFIG.nameBn },
            mainEntityOfPage: canonicalUrl,
          }}
        />

        <Link
          href="/activities"
          className="no-print inline-flex items-center gap-1.5 text-sm font-bold text-[#0B5D44] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          সকল উদ্যোগে ফিরে যান
        </Link>

        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={local.isRepeatLoan ? "solid" : "emerald"}>
              {local.category}
            </Badge>
            <Badge variant="neutral">{local.caseCode}</Badge>
            <span className="text-sm text-[#4E5D58]">{local.dateLabel}</span>
          </div>
          <h1 className="text-2xl font-bold leading-snug text-[#17211E] sm:text-4xl">
            {local.titleBn}
          </h1>
          <p className="text-base leading-relaxed text-[#4E5D58]">
            {local.summaryBn}
          </p>
        </header>

        <figure className="overflow-hidden rounded-2xl border border-[#D1DBD7] bg-[#EDF5F2]">
          <img
            src={local.image}
            alt={local.titleBn}
            className="aspect-[16/10] w-full object-cover"
          />
        </figure>

        <aside className="grid grid-cols-1 gap-3 rounded-2xl border border-[#1F2937] bg-[#EDF5F2] p-5 sm:grid-cols-2">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#4E5D58]">গ্রাম ও এলাকা</p>
              <p className="text-sm font-bold text-[#17211E]">
                {local.village}
                {local.areaDetail ? ` (${local.areaDetail})` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Calendar className="mt-1 h-4 w-4 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#4E5D58]">সময়কাল / তারিখ</p>
              <p className="text-sm font-bold text-[#17211E]">{local.dateLabel}</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UserCheck className="mt-1 h-4 w-4 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#4E5D58]">উপকারভোগী</p>
              <p className="text-sm font-bold text-[#17211E]">
                {local.beneficiaryLabel}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Coins className="mt-1 h-4 w-4 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            <div>
              <p className="text-xs font-bold text-[#4E5D58]">বিতরণকৃত পরিমাণ</p>
              <p className="text-base font-bold tabular-nums text-[#0B5D44]">
                {formatTaka(local.amount)}
              </p>
            </div>
          </div>
        </aside>

        <div className="space-y-4 text-base leading-[1.85] text-[#17211E] sm:text-[17px]">
          {local.storyBn.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#D1DBD7] bg-white px-4 py-3 text-sm text-[#4E5D58]">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-[#0B5D44]"
            aria-hidden="true"
          />
          <span>{local.privacyNote}</span>
        </div>

        <ShareButtons url={canonicalUrl} title={local.titleBn} />

        <section className="no-print rounded-2xl border border-[#0B5D44] bg-[#EDF5F2] p-6 text-center">
          <h2 className="text-xl font-bold text-[#17211E]">
            এমন আরেকটি উদ্যোগে শরিক হোন
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-sm text-[#4E5D58]">
            আপনার সহায়তা সরাসরি যাচাইকৃত পরিবারগুলোর কাছে সম্মানের সাথে পৌঁছে
            যাবে।
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={buttonClasses("primary", "lg")}>
              <Heart className="h-4 w-4" aria-hidden="true" />
              সহায়তা করুন
            </Link>
            <Link href="/transparency" className={buttonClasses("outline", "lg")}>
              স্বচ্ছতার হিসাব দেখুন
            </Link>
          </div>
        </section>
      </article>
    );
  }

  // Fallback to live Rust Axum API for admin-published dynamic stories
  const remote = await fetchActivityBySlug(slug);
  if (!remote) notFound();

  const cover = pickActivityImage(`${remote.category_bn} ${remote.slug}`, remote.cover_image_url);
  const canonicalUrl = absoluteUrl(`/activities/${remote.slug}`);
  const paragraphs = remote.body_bn.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);

  return (
    <article className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: remote.title_bn,
          description: remote.summary_bn,
          image: [absoluteUrl(remote.og_image_url || cover)],
          datePublished: remote.activity_date,
          author: { "@type": "Organization", name: SITE_CONFIG.nameBn },
          publisher: { "@type": "Organization", name: SITE_CONFIG.nameBn },
          mainEntityOfPage: canonicalUrl,
        }}
      />
      <Link href="/activities" className="no-print inline-flex items-center gap-1.5 text-sm font-bold text-[#0B5D44] hover:underline">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        সকল উদ্যোগে ফিরে যান
      </Link>
      <header className="space-y-3">
        <Badge variant="emerald">{remote.category_bn}</Badge>
        <h1 className="text-2xl font-bold text-[#17211E] sm:text-4xl">{remote.title_bn}</h1>
        <p className="text-sm text-[#4E5D58]">
          {remote.location_bn} • {formatBnDate(remote.activity_date)} •{" "}
          {formatBnNumber(remote.beneficiary_count)} জন উপকারভোগী •{" "}
          {formatBdt(remote.amount_spent)}
        </p>
      </header>
      <img src={cover} alt={remote.title_bn} className="aspect-[16/10] w-full rounded-2xl border border-[#D1DBD7] object-cover" />
      <div className="space-y-4 text-base leading-[1.85] text-[#17211E]">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <ActivityGallery urls={Array.isArray(remote.gallery_urls) ? remote.gallery_urls : []} title={remote.title_bn} />
      <ShareButtons url={canonicalUrl} title={remote.title_bn} />
    </article>
  );
}
