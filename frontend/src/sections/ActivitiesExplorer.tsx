"use client";

import { ArrowRight, Calendar, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/FormFields";
import {
  COMMUNITY_EVENTS,
  VILLAGES,
  getFilteredActivities,
  type FilterTab,
} from "@/data/activities";
import { formatBnNumber, formatTaka } from "@/lib/format";

const FILTER_TABS: FilterTab[] = [
  "সব",
  "কর্জে হাসানা",
  "চিকিৎসা",
  "বিবাহ",
  "শিক্ষা ও ত্রাণ",
];

export function ActivitiesExplorer({
  initialTab = "সব",
  initialVillage = "সব",
  showEvents = true,
  limit,
  heading = "গ্রামভিত্তিক ও খাতভিত্তিক উদ্যোগ",
}: {
  initialTab?: FilterTab;
  initialVillage?: string;
  showEvents?: boolean;
  limit?: number;
  heading?: string;
}) {
  const [activeTab, setActiveTab] = useState<FilterTab>(initialTab);
  const [village, setVillage] = useState<string>(initialVillage);

  const allMatches = getFilteredActivities({ tab: activeTab, village });
  const visible = limit ? allMatches.slice(0, limit) : allMatches;

  return (
    <section className="border-y border-[#D1DBD7] bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl space-y-8 px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="space-y-1.5">
            <p className="text-sm font-bold text-[#0B5D44]">
              বাস্তব গল্প ও টাইমলাইন
            </p>
            <h2 className="text-2xl font-bold text-[#17211E] sm:text-3xl">
              {heading}
            </h2>
            <p className="text-sm text-[#4E5D58]">
              প্রদর্শিত উদ্যোগ: {formatBnNumber(allMatches.length)}টি (সম্মানজনক
              গোপনীয়তা বজায় রেখে প্রকাশিত)
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="বিভাগ ফিল্টার">
              {FILTER_TABS.map((tab) => {
                const selected = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setActiveTab(tab)}
                    className={`min-h-[38px] cursor-pointer rounded-full border px-3.5 text-sm font-bold transition-colors ${
                      selected
                        ? "border-[#0B5D44] bg-[#0B5D44] text-white"
                        : "border-[#D1DBD7] bg-[#F8FAF9] text-[#17211E] hover:border-[#0B5D44] hover:text-[#0B5D44]"
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            <div className="w-full sm:w-48">
              <Select
                aria-label="গ্রাম নির্বাচন করুন"
                value={village}
                onChange={(e) => setVillage(e.target.value)}
                className="min-h-[40px] py-1.5 text-sm"
              >
                <option value="সব">সকল গ্রাম</option>
                {VILLAGES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
                <option value="সব গ্রাম">সব গ্রাম (সম্মিলিত)</option>
              </Select>
            </div>
          </div>
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-[#D1DBD7] bg-[#F8FAF9] p-10 text-center text-[#4E5D58]">
            এই ফিল্টারে কোনো উদ্যোগ পাওয়া যায়নি। অন্য গ্রাম বা বিভাগ নির্বাচন করুন।
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-[#D1DBD7] bg-[#F8FAF9] transition-all hover:border-[#0B5D44] hover:bg-white hover:shadow-sm"
              >
                <Link
                  href={`/activities/${item.slug}`}
                  className="aspect-[16/10] w-full overflow-hidden bg-[#EDF5F2]"
                >
                  <img
                    src={item.image}
                    alt={item.titleBn}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    loading="lazy"
                  />
                </Link>

                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={item.isRepeatLoan ? "solid" : "emerald"}>
                      {item.category}
                    </Badge>
                    <span className="text-sm font-bold tabular-nums text-[#0B5D44]">
                      {formatTaka(item.amount)}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold leading-snug text-[#17211E]">
                    <Link
                      href={`/activities/${item.slug}`}
                      className="hover:text-[#0B5D44]"
                    >
                      {item.titleBn}
                    </Link>
                  </h3>

                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4E5D58]">
                    {item.summaryBn}
                  </p>

                  <div className="mt-4 space-y-2 border-t border-[#D1DBD7] pt-3 text-xs text-[#4E5D58]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-[#0B5D44]"
                          aria-hidden="true"
                        />
                        {item.village}
                        {item.areaDetail ? ` (${item.areaDetail})` : ""}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {item.dateLabel}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[#0B5D44]">
                      <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{item.privacyNote}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {limit && allMatches.length > limit && (
          <div className="flex justify-center pt-2">
            <Link
              href="/activities"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#0B5D44] bg-white px-6 text-sm font-bold text-[#0B5D44] hover:bg-[#EDF5F2]"
            >
              সকল {formatBnNumber(allMatches.length)}টি উদ্যোগ দেখুন
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}

        {showEvents && (
          <div className="border-t border-[#D1DBD7] pt-8">
            <h3 className="mb-4 text-lg font-bold text-[#17211E]">
              কমিউনিটি আয়োজন ও সভা
            </h3>
            <div className="grid gap-4 md:grid-cols-2">
              {COMMUNITY_EVENTS.map((evt) => (
                <div
                  key={evt.id}
                  className="flex flex-col gap-2 rounded-xl border border-[#D1DBD7] bg-[#EDF5F2] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#17211E]">
                      {evt.titleBn}
                    </span>
                    <Badge variant="neutral">{evt.dateLabel}</Badge>
                  </div>
                  <p className="text-sm leading-relaxed text-[#4E5D58]">
                    {evt.summaryBn}
                  </p>
                  <p className="inline-flex items-center gap-1 text-xs font-bold text-[#0B5D44]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    {evt.locationBn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
