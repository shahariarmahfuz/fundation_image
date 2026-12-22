import type { Metadata } from "next";
import Link from "next/link";

import { ActivityCard } from "@/components/activities/ActivityCard";
import { Card } from "@/components/ui/Card";
import { fetchActivities } from "@/lib/api";
import { formatBnNumber } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "সম্পন্ন কার্যক্রম",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের মাঠপর্যায়ে সম্পন্ন সকল মানবিক সহায়তা কার্যক্রমের প্রতিবেদন।",
  path: "/activities",
});

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  const activeCategory = category?.trim() || "";
  const data = await fetchActivities({
    category: activeCategory || undefined,
    limit: 36,
    offset: 0,
  });

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-2 border-b border-[#D5DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B6B46]">মাঠপর্যায়ের প্রতিবেদন</p>
        <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
          সম্পন্ন কার্যক্রমসমূহ
        </h1>
        <p className="text-sm text-[#4B5550]">
          মোট প্রকাশিত প্রতিবেদন: {formatBnNumber(data.total)}টি
        </p>
      </header>

      <nav
        aria-label="কার্যক্রমের বিভাগ"
        className="flex flex-wrap items-center gap-2"
      >
        <Link
          href="/activities"
          className={`inline-flex min-h-[38px] items-center rounded-md border px-3.5 text-sm font-bold transition-colors ${
            !activeCategory
              ? "border-[#0B6B46] bg-[#0B6B46] text-white"
              : "border-[#D5DBD7] bg-white text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
          }`}
        >
          সকল বিভাগ
        </Link>
        {data.categories.map((cat) => {
          const active = activeCategory === cat;
          return (
            <Link
              key={cat}
              href={`/activities?category=${encodeURIComponent(cat)}`}
              className={`inline-flex min-h-[38px] items-center rounded-md border px-3.5 text-sm font-bold transition-colors ${
                active
                  ? "border-[#0B6B46] bg-[#0B6B46] text-white"
                  : "border-[#D5DBD7] bg-white text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
              }`}
            >
              {cat}
            </Link>
          );
        })}
      </nav>

      {data.items.length === 0 ? (
        <Card className="p-10 text-center text-[#4B5550]">
          এই বিভাগে বর্তমানে কোনো প্রকাশিত কার্যক্রম নেই।
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {data.items.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      )}
    </div>
  );
}
