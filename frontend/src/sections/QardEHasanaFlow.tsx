import { HandCoins, RefreshCw, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";

const STEPS = [
  {
    step: "০১",
    icon: HandCoins,
    title: "সুদমুক্ত পুঁজি প্রদান",
    body: "যাচাইকৃত অসচ্ছল বা পরিশ্রমী পরিবারকে কোনো সুদ বা অতিরিক্ত চার্জ ছাড়াই ব্যবসা ও স্বাবলম্বিতার জন্য কর্জে হাসানা দেওয়া হয়।",
  },
  {
    step: "০২",
    icon: ShieldCheck,
    title: "মর্যাদার সাথে আয় ও পরিশোধ",
    body: "গ্রহীতা নিজ পরিশ্রমে ব্যবসা চালিয়ে সুবিধাজনক সময়ে মূল টাকাটি সততার সাথে ফাউন্ডেশনে ফেরত দেন।",
  },
  {
    step: "০৩",
    icon: RefreshCw,
    title: "আরেকটি পরিবারের সহায়তায় পুনঃব্যবহার",
    body: "ফেরত আসা একই অর্থ দিয়ে আবার অন্য কোনো পরিবারকে স্বাবলম্বী হতে সহায়তা বা পুনঃঋণ প্রদান করা হয়।",
  },
];

export function QardEHasanaFlow() {
  return (
    <section
      id="qard-e-hasana"
      className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16"
    >
      <Reveal className="rounded-3xl border border-[#0B5D44]/20 bg-[#EDF5F2] p-6 sm:p-10">
        <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-bold text-[#0B5D44]">
              টেকসই মানবিক মডেল
            </p>
            <h2 className="text-2xl font-bold text-[#17211E] sm:text-3xl">
              কর্জে হাসানা যেভাবে কাজ করে
            </h2>
            <p className="text-base leading-relaxed text-[#4E5D58]">
              এককালীন দানের পাশাপাশি আমরা সুদমুক্ত ঋণ (কর্জে হাসানা)-কে সর্বোচ্চ
              গুরুত্ব দিই — আমাদের মোট তহবিলের ৪৮.৭% (৪৭,০০০৳) এই খাতেই ব্যয়
              হয়েছে।
            </p>
          </div>
          <Badge variant="solid">বাস্তব উদাহরণ: BF-14</Badge>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STEPS.map(({ step, icon: Icon, title, body }) => (
            <div
              key={step}
              className="rounded-2xl border border-[#D1DBD7] bg-white p-6"
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#EDF5F2] text-[#0B5D44]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="text-2xl font-bold tabular-nums text-[#0B5D44]/35">
                  {step}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[#17211E]">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4E5D58]">
                {body}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-[#1F2937] bg-white p-5 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-xs font-bold text-[#0B5D44]">
              বাস্তব পুনঃঋণ সাফল্যের গল্প • দুর্গাপ্রসাদ
            </p>
            <p className="text-sm leading-relaxed text-[#17211E]">
              <strong>শাহিদা (বিধবা)</strong> প্রথম কর্জে হাসানা সততার সাথে
              সম্পূর্ণ পরিশোধ করায় তাকে পুনরায়{" "}
              <strong className="tabular-nums">৫,০০০৳</strong> সুদমুক্ত ঋণ
              প্রদান করা হয়েছে।
            </p>
          </div>
          <Link
            href="/activities/durgaprasad-shahida-repeat-qard-e-hasana"
            className="shrink-0 text-sm font-bold text-[#0B5D44] underline underline-offset-4 hover:text-[#084734]"
          >
            গল্পটি পড়ুন →
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
