import type { Metadata } from "next";

import { AboutTeaser } from "@/components/home/AboutTeaser";
import { FundsGrid } from "@/components/home/FundsGrid";
import { HeroSlider } from "@/components/home/HeroSlider";
import { ImpactCounters } from "@/components/home/ImpactCounters";
import { LatestActivities } from "@/components/home/LatestActivities";
import { QuickDonateBar } from "@/components/home/QuickDonateBar";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { fetchOverview } from "@/lib/api";
import { DEFAULT_SETTINGS } from "@/lib/fallback";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "ভ্রাতৃত্ব ফাউন্ডেশন — মানবতার সেবায়, স্বচ্ছতার সাথে",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের অফিসিয়াল ওয়েবসাইট। যাকাত, সাদাকায়ে জারিয়াহ, জরুরি ত্রাণ ও স্বাবলম্বীকরণ প্রকল্পে অংশ নিন এবং স্বচ্ছ আয়-ব্যয় খাতা দেখুন।",
  path: "/",
});

export default async function HomePage() {
  const { data, offline } = await fetchOverview();
  const slides =
    data.site_settings.hero_slides && data.site_settings.hero_slides.length > 0
      ? data.site_settings.hero_slides
      : DEFAULT_SETTINGS.hero_slides ?? [];

  return (
    <>
      <HeroSlider slides={slides} />
      <QuickDonateBar funds={data.featured_funds} />

      {offline && (
        <div className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
          <InlineAlert
            type="info"
            message="সার্ভারের সাথে সংযোগ স্থাপন সম্ভব হয়নি। এটি অস্থায়ী নমুনা প্রদর্শন; ব্যাকএন্ড চালু হলে সরাসরি তথ্য দেখা যাবে।"
          />
        </div>
      )}

      <FundsGrid funds={data.featured_funds} />
      <LatestActivities activities={data.latest_activities} />
      <ImpactCounters
        totalRaised={data.total_raised}
        totalDisbursed={data.total_disbursed}
        totalBeneficiaries={data.total_beneficiaries}
        totalActivities={data.total_activities}
      />
      <AboutTeaser />
    </>
  );
}
