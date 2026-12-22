import type { Metadata } from "next";
import Link from "next/link";

import { DisbursementsTable } from "@/components/transparency/DisbursementsTable";
import { DonationsTable } from "@/components/transparency/DonationsTable";
import { FundBreakdownTable } from "@/components/transparency/FundBreakdownTable";
import { LedgerFilters } from "@/components/transparency/LedgerFilters";
import { LedgerSummaryCards } from "@/components/transparency/LedgerSummaryCards";
import { buttonClasses } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { fetchTransparency } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "আয়-ব্যয় ও স্বচ্ছতা খাতা",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের উন্মুক্ত আর্থিক স্বচ্ছতা খাতা: যাচাইকৃত অনুদান, ব্যয়ের বিবরণ এবং তহবিলভিত্তিক অবশিষ্ট ব্যালেন্স।",
  path: "/transparency",
});

export default async function TransparencyPage({
  searchParams,
}: {
  searchParams: Promise<{ fund?: string; category?: string; year?: string }>;
}) {
  const { fund = "", category = "", year = "" } = await searchParams;
  const [{ data, offline }, unfiltered] = await Promise.all([
    fetchTransparency({
      fund: fund || undefined,
      category: category || undefined,
      year: year || undefined,
    }),
    category ? fetchTransparency({}) : Promise.resolve({ data: null, offline: false }),
  ]);

  const categoriesSource = unfiltered.data?.disbursements ?? data?.disbursements ?? [];
  const categories = Array.from(
    new Set(categoriesSource.map((d) => d.category_bn)),
  ).sort();

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-2 border-b border-[#D5DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B6B46]">উন্মুক্ত হিসাবরক্ষণ</p>
        <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
          আয়-ব্যয় ও স্বচ্ছতা খাতা
        </h1>
        <p className="max-w-3xl text-base text-[#4B5550]">
          কেবল অ্যাডমিন কর্তৃক যাচাইকৃত অনুদান এবং ব্যয়ের হিসাব এখানে সরাসরি
          ডাটাবেস থেকে গণনা করে প্রদর্শিত হয়। দাতাদের মোবাইল নম্বর ও ট্রানজেকশন
          আইডি কখনোই প্রকাশ করা হয় না।
        </p>
      </header>

      {offline || !data ? (
        <InlineAlert
          type="error"
          message="স্বচ্ছতা খাতার তথ্য এই মুহূর্তে লোড করা সম্ভব হয়নি। অনুগ্রহ করে পরে আবার চেষ্টা করুন।"
        />
      ) : (
        <div className="space-y-8">
          <LedgerSummaryCards summary={data.summary} />

          <LedgerFilters
            funds={data.fund_breakdown}
            categories={categories}
            activeFund={fund}
            activeCategory={category}
            activeYear={year}
          />

          <FundBreakdownTable rows={data.fund_breakdown} />
          <DonationsTable donations={data.recent_verified_donations} />
          <DisbursementsTable disbursements={data.disbursements} />

          <div className="no-print flex justify-center pt-4">
            <Link href="/donate" className={buttonClasses("primary", "lg")}>
              স্বচ্ছ এই উদ্যোগে অনুদান দিন
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
