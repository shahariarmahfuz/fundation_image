import { Mail, MapPin, Phone } from "lucide-react";
import type { Metadata } from "next";

import { CommunityContactForm } from "@/components/contact/CommunityContactForm";
import { Card } from "@/components/ui/Card";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata({
  title: "যোগাযোগ",
  description:
    "ভ্রাতৃত্ব ফাউন্ডেশন, সোনারগাঁও (মোগরাপাড়া), নারায়ণগঞ্জ — যোগাযোগের তথ্য ও বার্তা পাঠানোর ফর্ম।",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10 sm:px-6 sm:py-14">
      <header className="space-y-2 border-b border-[#D1DBD7] pb-6">
        <p className="text-sm font-bold text-[#0B5D44]">যোগাযোগ ও পরামর্শ</p>
        <h1 className="text-3xl font-bold text-[#17211E] sm:text-4xl">
          আমাদের সাথে যোগাযোগ করুন
        </h1>
        <p className="text-base text-[#4E5D58]">
          কোনো অসহায় পরিবারের তথ্য জানাতে, স্বেচ্ছাসেবক হতে বা যেকোনো জিজ্ঞাসায়
          আমাদের লিখুন।
        </p>
      </header>

      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <Card className="h-fit space-y-5 p-6">
          <h2 className="text-lg font-bold text-[#17211E]">কমিউনিটি কার্যালয়</h2>
          <div className="space-y-4 text-sm text-[#4E5D58]">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#17211E]">এলাকা ও ঠিকানা</p>
                <p>{SITE_CONFIG.contact.officeAddressBn}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#17211E]">হেল্পলাইন</p>
                <p>{SITE_CONFIG.contact.helplinePlaceholder}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
              <div>
                <p className="font-bold text-[#17211E]">ইমেইল</p>
                <p className="break-all">{SITE_CONFIG.contact.emailPlaceholder}</p>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-[#17211E]">বার্তা পাঠান</h2>
          <CommunityContactForm />
        </Card>
      </div>
    </div>
  );
}
