import type { Metadata } from "next";

import { ManualDonateClient } from "@/components/donate/ManualDonateClient";
import { fetchOverview } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "সহায়তা করুন",
  description:
    "বিকাশ, নগদ, রকেট বা ব্যাংক ট্রান্সফারের মাধ্যমে ভ্রাতৃত্ব ফাউন্ডেশনে অনুদান পাঠান এবং ট্রানজেকশন আইডি জমা দিন।",
  path: "/donate",
});

export default async function DonatePage({
  searchParams,
}: {
  searchParams: Promise<{ fund?: string; amount?: string }>;
}) {
  const { fund, amount } = await searchParams;
  const { data } = await fetchOverview();

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-10 sm:px-6 sm:py-14">
      <header className="mx-auto max-w-2xl space-y-2 text-center">
        <p className="text-sm font-bold text-[#0B5D44]">মানবতার পাশে দাঁড়ান</p>
        <h1 className="text-3xl font-bold text-[#17211E] sm:text-4xl">
          সহায়তা প্রদান করুন
        </h1>
        <p className="text-base text-[#4E5D58]">
          বিকাশ, নগদ, রকেট বা ব্যাংক ট্রান্সফারে অর্থ পাঠিয়ে নিচের ফর্মে আপনার
          ট্রানজেকশন আইডি (TrxID) জমা দিন।
        </p>
      </header>

      <ManualDonateClient
        funds={data.featured_funds}
        liveAccounts={data.site_settings.payment_accounts}
        initialFundSlug={fund}
        initialAmount={amount}
      />
    </div>
  );
}
