import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";

export function AboutTeaser() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="grid items-center gap-8 rounded-xl border border-[#D5DBD7] bg-white p-6 sm:p-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <p className="text-sm font-bold text-[#0B6B46]">আমাদের প্রতিশ্রুতি</p>
          <h2 className="text-2xl font-bold leading-snug text-[#141917] sm:text-3xl">
            প্রতিটি টাকার স্বচ্ছ হিসাব ও আমানতের মর্যাদা রক্ষা
          </h2>
          <p className="text-base leading-relaxed text-[#4B5550]">
            ভ্রাতৃত্ব ফাউন্ডেশনে প্রতিটি অনুদান ম্যানুয়াল যাচাইয়ের মাধ্যমে নিশ্চিত
            করা হয় এবং ব্যয়ের প্রতিটি খাত সবার জন্য উন্মুক্ত স্বচ্ছতা খাতায় যুক্ত
            রাখা হয়। দাতার ব্যক্তিগত তথ্য সম্পূর্ণ গোপন রাখা আমাদের নীতিগত
            অঙ্গীকার।
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link href="/about" className={buttonClasses("primary")}>
              আমাদের সম্পর্কে জানুন
            </Link>
            <Link href="/transparency" className={buttonClasses("outline")}>
              স্বচ্ছতা খাতা দেখুন
            </Link>
          </div>
        </div>

        <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-[#D5DBD7] bg-[#EDF6F2]">
          <img
            src="/images/self-reliance.jpg"
            alt="স্বাবলম্বীকরণ প্রকল্পে অংশগ্রহণকারী"
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
