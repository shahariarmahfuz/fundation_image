import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";

import { ContactForm } from "@/components/contact/ContactForm";
import { Card } from "@/components/ui/Card";
import { fetchOverview } from "@/lib/api";
import { safeUrl } from "@/lib/format";
import { buildMetadata } from "@/lib/seo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "যোগাযোগ ও স্বেচ্ছাসেবক",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশনের হেল্পলাইন, অফিস ঠিকানা, যোগাযোগ ফর্ম ও স্বেচ্ছাসেবক নিবন্ধন।",
  path: "/contact",
});

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const defaultType = type === "volunteer" ? "volunteer" : "contact";
  const { data } = await fetchOverview();
  const contact = data.site_settings.contact;
  const facebook = safeUrl(data.site_settings.social_links?.facebook);
  const youtube = safeUrl(data.site_settings.social_links?.youtube);

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-2 border-b border-[#D5DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B6B46]">যোগাযোগ</p>
        <h1 className="text-3xl font-bold text-[#141917] sm:text-4xl">
          আমাদের সাথে যোগাযোগ করুন
        </h1>
        <p className="text-base text-[#4B5550]">
          যেকোনো জিজ্ঞাসা, সহযোগিতা বা স্বেচ্ছাসেবক হিসেবে যুক্ত হতে নিচের ফর্মটি
          পূরণ করুন।
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <Card className="space-y-5 p-6">
            <h2 className="text-lg font-bold text-[#141917]">সরাসরি যোগাযোগ</h2>
            <div className="space-y-4 text-sm text-[#4B5550]">
              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B46]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[#141917]">হেল্পলাইন</p>
                  <p>{contact?.helpline || "+880 1700-000000 (Demo)"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B46]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[#141917]">ইমেইল</p>
                  <p className="break-all">
                    {contact?.email || "info@bhratritya.example"}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-5 w-5 shrink-0 text-[#0B6B46]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold text-[#141917]">কার্যালয়ের ঠিকানা</p>
                  <p>
                    {contact?.address_bn ||
                      "[নমুনা ঠিকানা] বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা-১২০৫"}
                  </p>
                </div>
              </div>
            </div>

            {(facebook || youtube) && (
              <div className="flex flex-wrap gap-2.5 border-t border-[#D5DBD7] pt-4">
                {facebook && (
                  <a
                    href={facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center rounded-md border border-[#D5DBD7] px-3.5 text-sm font-bold text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
                  >
                    Facebook
                  </a>
                )}
                {youtube && (
                  <a
                    href={youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center rounded-md border border-[#D5DBD7] px-3.5 text-sm font-bold text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
                  >
                    YouTube
                  </a>
                )}
              </div>
            )}
          </Card>
        </div>

        <Card className="p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-[#141917]">বার্তা পাঠান</h2>
          <ContactForm defaultType={defaultType} />
        </Card>
      </div>
    </div>
  );
}
