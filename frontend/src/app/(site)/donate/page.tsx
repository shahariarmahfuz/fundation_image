import type { Metadata } from "next";

import { DonateFlow } from "@/components/donate/DonateFlow";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { fetchOverview } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/fallback";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "অনুদান দিন",
  description:
    "বিকাশ, নগদ, রকেট বা ব্যাংক ট্রান্সফারের মাধ্যমে ভ্রাতৃত্ব ফাউন্ডেশনে নিরাপদে অনুদান পাঠান ও রেফারেন্স রসিদ সংগ্রহ করুন।",
  path: "/donate",
});

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ fund?: string; amount?: string }>;
}) {
  const { fund, amount } = await searchParams;
  const { data, offline } = await fetchOverview();
  const accounts =
    data.site_settings.payment_accounts ?? DEFAULT_SETTINGS.payment_accounts ?? {};

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
      <header className="mx-auto max-w-3xl space-y-2 text-center">
        <p className="text-sm font-bold text-[#0B6B46]">সহমর্মিতার অংশীদার হোন</p>
        <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
          অনুদান প্রদান করুন
        </h1>
        <p className="text-base text-[#4B5550]">
          নিচের ধাপগুলো অনুসরণ করে আপনার পছন্দের তহবিলে অনুদান পাঠান এবং
          ট্রানজেকশন আইডি জমা দিন।
        </p>
      </header>

      {offline && (
        <div className="mx-auto max-w-3xl">
          <InlineAlert
            type="error"
            message="এই মুহূর্তে API সার্ভারের সাথে সংযোগ পাওয়া যাচ্ছে না। পেমেন্ট তথ্য ডেমো হিসেবে দেখানো হচ্ছে।"
          />
        </div>
      )}

      <DonateFlow
        funds={data.featured_funds}
        accounts={accounts}
        initialFundSlug={fund}
        initialAmount={amount}
      />
    </div>
  );
}
