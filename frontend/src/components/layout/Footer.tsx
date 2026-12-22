import { Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/BrandLogo";
import { SITE_CONFIG } from "@/config/site";

export function Footer({ hasLogoFile }: { hasLogoFile: boolean }) {
  return (
    <footer className="no-print mt-16 bg-[#073828] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <BrandLogo hasLogoFile={hasLogoFile} />
            <div>
              <p className="text-lg font-bold leading-snug text-white">
                {SITE_CONFIG.nameBn}
              </p>
              <p className="text-xs text-white/75">{SITE_CONFIG.taglineBn}</p>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-white/85">
            {SITE_CONFIG.locationBn}। স্থানীয় মানুষের আস্থা, সম্মানজনক সহায়তা ও
            সম্পূর্ণ স্বচ্ছ হিসাবরক্ষণের মাধ্যমে আমরা মানবতার সেবায় কাজ করি।
          </p>
          <p className="inline-flex items-start gap-2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs text-white/80">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{SITE_CONFIG.contact.registrationPlaceholder}</span>
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-base font-bold text-white">দ্রুত লিংক</h3>
          <ul className="space-y-2.5 text-sm text-white/85">
            <li>
              <Link href="/" className="hover:text-white hover:underline">
                হোম
              </Link>
            </li>
            <li>
              <Link href="/activities" className="hover:text-white hover:underline">
                আমাদের সকল কাজ
              </Link>
            </li>
            <li>
              <Link href="/transparency" className="hover:text-white hover:underline">
                স্বচ্ছতার হিসাব (৯৬,৫০০৳)
              </Link>
            </li>
            <li>
              <Link href="/#qard-e-hasana" className="hover:text-white hover:underline">
                কর্জে হাসানা যেভাবে কাজ করে
              </Link>
            </li>
            <li>
              <Link href="/donate" className="hover:text-white hover:underline">
                সহায়তা করুন
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white hover:underline">
                যোগাযোগ
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-base font-bold text-white">যোগাযোগ ও এলাকা</h3>
          <ul className="space-y-3 text-sm text-white/85">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{SITE_CONFIG.contact.officeAddressBn}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{SITE_CONFIG.contact.helplinePlaceholder}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="break-all">
                {SITE_CONFIG.contact.emailPlaceholder}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-xs text-white/75 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} {SITE_CONFIG.nameBn} ({SITE_CONFIG.nameEn})।
            সর্বস্বত্ব সংরক্ষিত।
          </p>
          <Link href="/admin/login" className="hover:text-white hover:underline">
            অ্যাডমিন প্যানেল
          </Link>
        </div>
      </div>
    </footer>
  );
}
