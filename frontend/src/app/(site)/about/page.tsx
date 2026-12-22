import type { Metadata } from "next";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { fetchOverview } from "@/lib/api";
import { buildMetadata } from "@/lib/seo";

export const revalidate = 60;

export const metadata: Metadata = buildMetadata({
  title: "আমাদের সম্পর্কে",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের লক্ষ্য, উদ্দেশ্য, অনুদান বণ্টন নীতি, পরিচালনা পর্ষদ এবং নিবন্ধনের বিবরণ।",
  path: "/about",
});

const ALLOCATION_STEPS = [
  {
    title: "তহবিল গ্রহণ ও ম্যানুয়াল যাচাই",
    body: "বিকাশ, নগদ, রকেট বা ব্যাংক ট্রান্সফারের মাধ্যমে প্রাপ্ত প্রতিটি অনুদান ট্রানজেকশন আইডি মিলিয়ে অ্যাডমিন প্যানেলে যাচাই করা হয়।",
  },
  {
    title: "মাঠপর্যায়ে চাহিদা নিরূপণ",
    body: "আমাদের স্বেচ্ছাসেবকরা সরাসরি এলাকা পরিদর্শন করে প্রকৃত উপকারভোগী পরিবারগুলোর তালিকা প্রস্তুত করেন।",
  },
  {
    title: "স্বচ্ছ ব্যয় ও প্রকাশনা",
    body: "ব্যয়কৃত প্রতিটি টাকার বিবরণ স্বচ্ছতা খাতায় ও সম্পন্ন কার্যক্রমের প্রতিবেদনে সর্বসাধারণের জন্য প্রকাশ করা হয়।",
  },
];

const COMMITTEE_PLACEHOLDERS = [
  { role: "সভাপতি (Demo Placeholder)", name: "নাম চূড়ান্ত হওয়ার অপেক্ষায়" },
  { role: "সাধারণ সম্পাদক (Demo Placeholder)", name: "নাম চূড়ান্ত হওয়ার অপেক্ষায়" },
  { role: "কোষাধ্যক্ষ (Demo Placeholder)", name: "নাম চূড়ান্ত হওয়ার অপেক্ষায়" },
];

export default async function AboutPage() {
  const { data } = await fetchOverview();
  const regLabel =
    data.site_settings.registration?.label_bn ||
    "[নমুনা নিবন্ধন নম্বর — চূড়ান্ত হলে হালনাগাদ করা হবে]";

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-3 border-b border-[#D5DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B6B46]">পরিচিতি ও নীতিমালা</p>
        <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
          ভ্রাতৃত্ব ফাউন্ডেশন সম্পর্কে
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-[#4B5550]">
          ভ্রাতৃত্ব ফাউন্ডেশন একটি অলাভজনক, মানবিক ও স্বেচ্ছাসেবী কল্যাণ সংস্থা।
          সমাজের অসহায়, দুস্থ ও দুর্যোগকবলিত মানুষের পাশে মর্যাদার সাথে দাঁড়ানো
          এবং প্রতিটি অনুদানের পূর্ণ স্বচ্ছতা নিশ্চিত করাই আমাদের মূল অঙ্গীকার।
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        <Card className="p-6">
          <h2 className="text-xl font-bold text-[#0B6B46]">আমাদের লক্ষ্য (Mission)</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5550]">
            খাদ্য, শীতবস্ত্র, বিশুদ্ধ পানি, জরুরি দুর্যোগ ত্রাণ ও স্বাবলম্বীকরণ
            প্রকল্পের মাধ্যমে দেশের প্রান্তিক মানুষের জীবনমান উন্নয়নে কার্যকর ও
            আমানতদার ভূমিকা পালন করা।
          </p>
        </Card>
        <Card className="p-6">
          <h2 className="text-xl font-bold text-[#0B6B46]">আমাদের স্বপ্ন (Vision)</h2>
          <p className="mt-2 text-sm leading-relaxed text-[#4B5550]">
            এমন একটি সহমর্মী ও স্বাবলম্বী বাংলাদেশ গড়ে তোলা, যেখানে প্রতিটি মানুষ
            সম্মানের সাথে মৌলিক চাহিদা পূরণ করতে পারবে এবং মানবিক কাজে পূর্ণ
            আস্থা ও স্বচ্ছতা বজায় থাকবে।
          </p>
        </Card>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#141917]">অনুদান কীভাবে বণ্টিত হয়</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {ALLOCATION_STEPS.map((step, i) => (
            <Card key={step.title} className="p-5">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#0B6B46] text-sm font-bold text-white">
                {i + 1}
              </span>
              <h3 className="mt-3 text-base font-bold text-[#141917]">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#4B5550]">
                {step.body}
              </p>
            </Card>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold text-[#141917]">
          পরিচালনা পর্ষদ (নমুনা কাঠামো)
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {COMMITTEE_PLACEHOLDERS.map((m) => (
            <Card key={m.role} className="p-5">
              <p className="text-xs font-bold text-[#0B6B46]">{m.role}</p>
              <p className="mt-1 text-base font-bold text-[#141917]">{m.name}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="rounded-lg border border-[#171614] bg-[#EDF6F2] p-6">
        <h2 className="text-lg font-bold text-[#141917]">নিবন্ধন সংক্রান্ত তথ্য</h2>
        <p className="mt-2 text-sm text-[#4B5550]">{regLabel}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link href="/transparency" className={buttonClasses("primary")}>
            স্বচ্ছতা খাতা দেখুন
          </Link>
          <Link href="/donate" className={buttonClasses("outline")}>
            অনুদান দিন
          </Link>
        </div>
      </section>
    </div>
  );
}
