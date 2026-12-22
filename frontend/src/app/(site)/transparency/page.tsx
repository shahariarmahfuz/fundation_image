import type { Metadata } from "next";
import Link from "next/link";

import { VerifiedLedgerClient } from "@/components/transparency/VerifiedLedgerClient";
import { buttonClasses } from "@/components/ui/Button";
import { getTotalDistributed } from "@/data/activities";
import { formatTaka } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "স্বচ্ছতার হিসাব (৯৬,৫০০৳ লেজার)",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের সকল ১৬টি যাচাইকৃত আর্থিক উদ্যোগের পূর্ণাঙ্গ ও অনুসন্ধানযোগ্য স্বচ্ছতা খাতা।",
  path: "/transparency",
});

export default function TransparencyPage() {
  const total = getTotalDistributed();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-2 border-b border-[#D1DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B5D44]">শতভাগ স্বচ্ছ হিসাবরক্ষণ</p>
        <h1 className="text-3xl font-bold text-[#17211E] sm:text-4xl">
          স্বচ্ছতার পূর্ণাঙ্গ হিসাব ({formatTaka(total)})
        </h1>
        <p className="max-w-3xl text-base text-[#4E5D58]">
          নিচের তালিকায় আমাদের যাচাইকৃত ১৬টি আর্থিক উদ্যোগের হিসাব রয়েছে। যেকোনো
          বিভাগ বা গ্রাম নির্বাচন করলে মোট হিসাব স্বয়ংক্রিয়ভাবে আপডেট হবে।
        </p>
      </header>

      <VerifiedLedgerClient />

      <div className="no-print flex justify-center pt-4">
        <Link href="/donate" className={buttonClasses("primary", "lg")}>
          এই স্বচ্ছ উদ্যোগে সহায়তা করুন
        </Link>
      </div>
    </div>
  );
}
