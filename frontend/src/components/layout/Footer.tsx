import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { safeUrl } from "@/lib/format";
import type { SiteSettingsMap } from "@/types/api";

export function Footer({
  settings,
  hasLogoFile,
}: {
  settings: SiteSettingsMap;
  hasLogoFile: boolean;
}) {
  const brandBn = settings.brand?.name_bn || "ভ্রাতৃত্ব ফাউন্ডেশন";
  const brandEn = settings.brand?.name_en || "Bhratritya Foundation";
  const address =
    settings.contact?.address_bn ||
    "[নমুনা ঠিকানা] বাড়ি ১২, রোড ৪, ধানমন্ডি, ঢাকা-১২০৫";
  const helpline = settings.contact?.helpline || "+880 1700-000000 (Demo)";
  const email = settings.contact?.email || "info@bhratritya.example";
  const regLabel =
    settings.registration?.label_bn ||
    "[নমুনা নিবন্ধন নম্বর — চূড়ান্ত হলে হালনাগাদ করা হবে]";
  const facebook = safeUrl(settings.social_links?.facebook);
  const youtube = safeUrl(settings.social_links?.youtube);
  const bkash = settings.payment_accounts?.bkash?.number || "01700-000001 (Demo)";
  const nagad = settings.payment_accounts?.nagad?.number || "01700-000002 (Demo)";
  const rocket = settings.payment_accounts?.rocket?.number || "01700-000003-0 (Demo)";

  return (
    <footer className="no-print mt-16 bg-[#063724] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <BrandLogo hasLogoFile={hasLogoFile} />
            <div>
              <p className="text-lg font-bold leading-snug text-white">
                {brandBn}
              </p>
              <p className="text-xs text-white/75">{brandEn}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-white/85">
            মানবিক সেবা, স্বচ্ছ হিসাবরক্ষণ ও যাচাইকৃত মাঠপর্যায়ের প্রতিবেদনের মাধ্যমে
            সমাজের অসহায় মানুষের পাশে দাঁড়াতে আমরা প্রতিশ্রুতিবদ্ধ।
          </p>
          <p className="inline-flex items-start gap-2 rounded-md border border-white/20 bg-white/5 px-3 py-2 text-xs text-white/85">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{regLabel}</span>
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-base font-bold text-white">প্রয়োজনীয় লিংক</h3>
          <ul className="space-y-2.5 text-sm text-white/85">
            <li>
              <Link href="/about" className="hover:text-white hover:underline">
                আমাদের সম্পর্কে
              </Link>
            </li>
            <li>
              <Link href="/activities" className="hover:text-white hover:underline">
                সম্পন্ন কার্যক্রম
              </Link>
            </li>
            <li>
              <Link href="/transparency" className="hover:text-white hover:underline">
                আয়-ব্যয় ও স্বচ্ছতা খাতা
              </Link>
            </li>
            <li>
              <Link href="/donate" className="hover:text-white hover:underline">
                অনুদান দিন
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white hover:underline">
                যোগাযোগ ও স্বেচ্ছাসেবক
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-bold text-white">অনুদানের মাধ্যম</h3>
          <ul className="space-y-2 text-sm text-white/85">
            <li>বিকাশ: {bkash}</li>
            <li>নগদ: {nagad}</li>
            <li>রকেট: {rocket}</li>
            <li>
              <Link
                href="/donate"
                className="inline-block pt-1 font-bold text-white underline underline-offset-4 hover:text-[#EDF6F2]"
              >
                ব্যাংক ও বিস্তারিত তথ্য দেখুন
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-bold text-white">যোগাযোগ</h3>
          <ul className="space-y-3 text-sm text-white/85">
            <li className="flex items-start gap-2">
              <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{helpline}</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-all">{email}</span>
            </li>
          </ul>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            {facebook && (
              <a
                href={facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-white/25 px-3 py-1.5 font-bold hover:bg-white/10"
              >
                Facebook
              </a>
            )}
            {youtube && (
              <a
                href={youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded border border-white/25 px-3 py-1.5 font-bold hover:bg-white/10"
              >
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/75 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {brandBn} ({brandEn})। সর্বস্বত্ব সংরক্ষিত।
          </p>
          <p>
            <Link href="/admin/login" className="hover:text-white hover:underline">
              অ্যাডমিন প্যানেল
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
