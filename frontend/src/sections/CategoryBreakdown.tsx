"use client";

import { motion } from "framer-motion";
import Link from "next/link";

import { getCategoryBreakdown, getTotalDistributed } from "@/data/activities";
import { formatBnNumber, formatBnPercent, formatTaka } from "@/lib/format";

export function CategoryBreakdown() {
  const breakdown = getCategoryBreakdown();
  const total = getTotalDistributed();

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="space-y-4">
          <p className="text-sm font-bold text-[#0B5D44]">খাতভিত্তিক বণ্টন</p>
          <h2 className="text-2xl font-bold leading-snug text-[#17211E] sm:text-3xl">
            আপনার প্রতিটি টাকা কোথায় ব্যয় হয়েছে
          </h2>
          <p className="text-base leading-relaxed text-[#4E5D58]">
            ভ্রাতৃত্ব ফাউন্ডেশনের মোট বিতরণকৃত{" "}
            <strong className="tabular-nums text-[#17211E]">
              {formatTaka(total)}
            </strong>{" "}
            সরাসরি ৭টি গ্রামের ও সম্মিলিত কর্মসূচির ১৬টি যাচাইকৃত উদ্যোগে ব্যয়
            হয়েছে। প্রায় অর্ধেক অর্থই গেছে স্থায়ী স্বাবলম্বিতার{" "}
            <strong className="text-[#0B5D44]">কর্জে হাসানা</strong> খাতে।
          </p>
          <div className="rounded-xl border border-[#D1DBD7] bg-[#EDF5F2] p-4">
            <p className="text-xs font-bold text-[#4E5D58]">
              সর্বমোট বিতরণকৃত (১৬টি এন্ট্রি)
            </p>
            <p className="mt-1 text-3xl font-bold tabular-nums text-[#0B5D44]">
              {formatTaka(total)}
            </p>
          </div>
          <Link
            href="/transparency"
            className="inline-block text-sm font-bold text-[#0B5D44] underline underline-offset-4 hover:text-[#084734]"
          >
            বিস্তারিত লেজার টেবিল দেখুন →
          </Link>
        </div>

        <div className="space-y-4 rounded-2xl border border-[#D1DBD7] bg-white p-5 sm:p-7">
          {breakdown.map((row, idx) => (
            <div key={row.category} className="space-y-1.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#17211E]">
                    {row.category}
                  </span>
                  <span className="text-xs text-[#4E5D58]">
                    ({formatBnNumber(row.count)}টি উদ্যোগ)
                  </span>
                </div>
                <div className="tabular-nums">
                  <span className="font-bold text-[#17211E]">
                    {formatTaka(row.amount)}
                  </span>
                  <span className="ml-2 text-xs font-bold text-[#0B5D44]">
                    {formatBnPercent(row.percentage)}
                  </span>
                </div>
              </div>

              <div className="h-3 w-full overflow-hidden rounded-full bg-[#EDF5F2]">
                <motion.div
                  initial={{ width: 0 }}
                  whileInView={{ width: `${row.percentage}%` }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    duration: 0.65,
                    delay: idx * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full rounded-full bg-[#0B5D44]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
