import type { Metadata } from "next";

import type { FilterTab } from "@/data/activities";
import { buildMetadata } from "@/lib/seo";
import { ActivitiesExplorer } from "@/sections/ActivitiesExplorer";

const VALID_TABS: FilterTab[] = [
  "সব",
  "কর্জে হাসানা",
  "চিকিৎসা",
  "বিবাহ",
  "শিক্ষা ও ত্রাণ",
];

export const metadata: Metadata = buildMetadata({
  title: "আমাদের সকল কাজ ও উদ্যোগ",
  description:
    "সোনারগাঁওয়ের ৭টি গ্রামে ভ্রাতৃত্ব ফাউন্ডেশনের ১৬টি যাচাইকৃত মানবিক উদ্যোগ ও ২টি কমিউনিটি আয়োজন।",
  path: "/activities",
});

export default async function ActivitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; village?: string }>;
}) {
  const { tab, village } = await searchParams;
  const initialTab = VALID_TABS.includes(tab as FilterTab)
    ? (tab as FilterTab)
    : "সব";

  return (
    <div className="py-6 sm:py-10">
      <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6">
        <p className="text-sm font-bold text-[#0B5D44]">আর্কাইভ ও মাঠপর্যায়ের কাজ</p>
        <h1 className="mt-1 text-3xl font-bold text-[#17211E] sm:text-4xl">
          আমাদের সম্পন্ন উদ্যোগসমূহ
        </h1>
        <p className="mt-2 max-w-2xl text-base text-[#4E5D58]">
          প্রতিটি উদ্যোগের মর্যাদা ও গোপনীয়তা বজায় রেখে খাত ও গ্রামভিত্তিক তথ্য
          উপস্থাপন করা হয়েছে।
        </p>
      </div>
      <ActivitiesExplorer
        initialTab={initialTab}
        initialVillage={village || "সব"}
        showEvents
        heading="সকল যাচাইকৃত উদ্যোগ (১৬টি)"
      />
    </div>
  );
}
