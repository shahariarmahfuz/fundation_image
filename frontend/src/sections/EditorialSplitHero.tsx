import { ArrowRight, CheckCircle2, Heart, MapPin } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { SITE_CONFIG } from "@/config/site";
import {
  getInitiativeCount,
  getTotalDistributed,
  getUniqueVillages,
} from "@/data/activities";
import { formatBnNumber, formatTaka } from "@/lib/format";

const BENTO_ITEMS = [
  {
    title: "কর্জে হাসানা",
    amount: "৪৭,০০০৳",
    subtitle: "সুদমুক্ত স্বাবলম্বী ঋণ",
    image: "/images/self-reliance.jpg",
    href: "/activities?tab=কর্জে+হাসানা",
    span: "col-span-2 sm:col-span-2 sm:row-span-2 min-h-[240px] sm:min-h-[340px]",
  },
  {
    title: "চিকিৎসা সহায়তা",
    amount: "১৬,৫০০৳",
    subtitle: "অস্ত্রোপচার ও জরুরি ওষুধ",
    image: "/images/medical-aid.jpg",
    href: "/activities?tab=চিকিৎসা",
    span: "col-span-1 min-h-[160px] sm:min-h-[164px]",
  },
  {
    title: "শিক্ষা সহায়তা",
    amount: "২,০০০৳",
    subtitle: "এতিম শিক্ষার্থীর স্কুল ফি",
    image: "/images/education-aid.jpg",
    href: "/activities?tab=শিক্ষা+ও+ত্রাণ",
    span: "col-span-1 min-h-[160px] sm:min-h-[164px]",
  },
  {
    title: "বিবাহ সহায়তা",
    amount: "১৯,৫০০৳",
    subtitle: "এতিম ও অসচ্ছল পরিবারে পাশে",
    image: "/images/hero-1.jpg",
    href: "/activities?tab=বিবাহ",
    span: "col-span-2 sm:col-span-2 min-h-[160px] sm:min-h-[156px]",
  },
];

export function EditorialSplitHero() {
  const total = getTotalDistributed();
  const count = getInitiativeCount();
  const villageCount = getUniqueVillages().length;

  return (
    <section className="border-b border-[#D1DBD7] bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-16">
        <Reveal className="space-y-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#0B5D44]/20 bg-[#EDF5F2] px-3.5 py-1.5 text-xs font-bold text-[#0B5D44] sm:text-sm">
            <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{SITE_CONFIG.locationBn}</span>
          </div>

          <h1 className="text-3xl font-bold leading-[1.28] tracking-tight text-[#17211E] sm:text-4xl lg:text-5xl">
            {SITE_CONFIG.taglineBn}
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-[#4E5D58] sm:text-[17px]">
            কোনো জাঁকজমক নয় — স্থানীয় প্রতিবেশীদের ভালোবাসা, মর্যাদা ও স্বচ্ছ
            হিসাবরক্ষণের ওপর দাঁড়িয়ে আছে ভ্রাতৃত্ব ফাউন্ডেশন। প্রতিটি টাকা
            কোথায় এবং কোন গ্রামে ব্যয় হয়েছে, তা সবার জন্য উন্মুক্ত।
          </p>

          <div
            aria-label="যাচাইকৃত প্রভাব সারসংক্ষেপ"
            className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-xl border border-[#1F2937]/20 bg-[#F8FAF9] px-4 py-2.5 text-sm font-bold tabular-nums text-[#17211E]"
          >
            <CheckCircle2
              className="h-4 w-4 shrink-0 text-[#0B5D44]"
              aria-hidden="true"
            />
            <span>{formatTaka(total)} বিতরণকৃত</span>
            <span aria-hidden="true" className="text-[#4E5D58]/50">
              •
            </span>
            <span>{formatBnNumber(count)}টি সফল উদ্যোগ</span>
            <span aria-hidden="true" className="text-[#4E5D58]/50">
              •
            </span>
            <span>{formatBnNumber(villageCount)}টি গ্রাম</span>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/donate" className={buttonClasses("primary", "lg")}>
              <Heart className="h-4 w-4" aria-hidden="true" />
              সহায়তা করুন
            </Link>
            <Link
              href="/transparency"
              className={buttonClasses("outline", "lg")}
            >
              স্বচ্ছতার হিসাব দেখুন
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.08} className="grid grid-cols-2 gap-3 sm:gap-3.5">
          {BENTO_ITEMS.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className={`group relative overflow-hidden rounded-2xl border border-[#D1DBD7] bg-[#EDF5F2] ${item.span}`}
            >
              <img
                src={item.image}
                alt={item.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#073828]/88 via-[#073828]/25 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 text-white sm:p-4">
                <p className="text-xs text-white/85">{item.subtitle}</p>
                <div className="mt-0.5 flex flex-wrap items-baseline justify-between gap-1.5">
                  <span className="text-base font-bold sm:text-lg">
                    {item.title}
                  </span>
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-bold tabular-nums backdrop-blur-xs">
                    {item.amount}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
