import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ActivityCard } from "@/components/activities/ActivityCard";
import { Badge } from "@/components/ui/Badge";
import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fetchFundBySlug } from "@/lib/api";
import { formatBdt, formatBnNumber, fundStatusLabel, pickFundImage } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const fund = await fetchFundBySlug(slug);
  if (!fund) {
    return buildMetadata({
      title: "তহবিল পাওয়া যায়নি",
      description: "অনুরোধকৃত তহবিলটি পাওয়া যায়নি।",
      path: `/funds/${slug}`,
      noIndex: true,
    });
  }
  return buildMetadata({
    title: fund.title_bn,
    description: fund.summary_bn,
    path: `/funds/${fund.slug}`,
    image: pickFundImage(fund.slug, fund.cover_image_url),
  });
}

export default async function FundDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const fund = await fetchFundBySlug(slug);
  if (!fund) notFound();

  const raised = Number(fund.raised_amount || 0);
  const target = fund.target_amount ? Number(fund.target_amount) : 0;
  const pct = target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={fund.status === "active" ? "emerald" : "neutral"}>
              {fundStatusLabel(fund.status)}
            </Badge>
            <span className="text-sm text-[#4B5550]">{fund.title_en}</span>
          </div>
          <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
            {fund.title_bn}
          </h1>
          <div className="aspect-[16/9] overflow-hidden rounded-lg border border-[#D5DBD7] bg-[#EDF6F2]">
            <img
              src={pickFundImage(fund.slug, fund.cover_image_url)}
              alt={fund.title_bn}
              className="h-full w-full object-cover"
            />
          </div>
          <p className="text-base leading-relaxed text-[#4B5550]">
            {fund.summary_bn}
          </p>
          <div className="space-y-3 whitespace-pre-line text-base leading-relaxed text-[#141917]">
            {fund.description_bn}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="space-y-5 p-6">
            <h2 className="text-lg font-bold text-[#141917]">তহবিলের অগ্রগতি</h2>

            <div className="space-y-2">
              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EDF6F2]">
                <div
                  className="h-full rounded-full bg-[#0B6B46]"
                  style={{ width: `${target > 0 ? pct : 100}%` }}
                />
              </div>
              <p className="text-right text-xs font-bold tabular-nums text-[#0B6B46]">
                {target > 0 ? `${formatBnNumber(pct)}% অর্জিত` : "উন্মুক্ত তহবিল"}
              </p>
            </div>

            <dl className="grid grid-cols-2 gap-4 border-y border-[#D5DBD7] py-4 text-sm">
              <div>
                <dt className="text-xs text-[#4B5550]">সংগৃহীত</dt>
                <dd className="text-lg font-bold tabular-nums text-[#0B6B46]">
                  {formatBdt(fund.raised_amount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5550]">লক্ষ্যমাত্রা</dt>
                <dd className="text-lg font-bold tabular-nums text-[#141917]">
                  {target > 0 ? formatBdt(fund.target_amount) : "উন্মুক্ত"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5550]">ব্যয়িত</dt>
                <dd className="font-bold tabular-nums text-[#141917]">
                  {formatBdt(fund.disbursed_amount)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4B5550]">যাচাইকৃত দাতা</dt>
                <dd className="font-bold tabular-nums text-[#141917]">
                  {formatBnNumber(fund.donor_count)} জন
                </dd>
              </div>
            </dl>

            <Link
              href={`/donate?fund=${encodeURIComponent(fund.slug)}`}
              className={buttonClasses("primary", "lg", "w-full")}
            >
              এই তহবিলে দান করুন
            </Link>
            <Link
              href={`/transparency?fund=${encodeURIComponent(fund.slug)}`}
              className={buttonClasses("outline", "default", "w-full")}
            >
              স্বচ্ছতা হিসাব দেখুন
            </Link>
          </Card>
        </aside>
      </div>

      {fund.recent_activities.length > 0 && (
        <section className="space-y-5 border-t border-[#D5DBD7] pt-10">
          <h2 className="text-2xl font-bold text-[#141917]">
            সংশ্লিষ্ট সম্পন্ন কার্যক্রম
          </h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {fund.recent_activities.map((act) => (
              <ActivityCard key={act.id} activity={act} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
