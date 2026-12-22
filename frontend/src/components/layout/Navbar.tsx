import { Heart } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { MobileDrawer, type NavItem } from "@/components/layout/MobileDrawer";
import { buttonClasses } from "@/components/ui/Button";
import type { SiteSettingsMap } from "@/types/api";

const NAV_LINKS: NavItem[] = [
  { href: "/", label: "হোম" },
  { href: "/about", label: "আমাদের সম্পর্কে" },
  { href: "/activities", label: "কার্যক্রম" },
  { href: "/transparency", label: "স্বচ্ছতা" },
  { href: "/contact", label: "যোগাযোগ" },
];

export function Navbar({
  settings,
  hasLogoFile,
}: {
  settings: SiteSettingsMap;
  hasLogoFile: boolean;
}) {
  const brandBn = settings.brand?.name_bn || "ভ্রাতৃত্ব ফাউন্ডেশন";
  const taglineBn = settings.brand?.tagline_bn || "মানবতার সেবায়, স্বচ্ছতার সাথে";

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#D5DBD7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <BrandLogo hasLogoFile={hasLogoFile} />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-base font-bold text-[#0B6B46] sm:text-lg">
              {brandBn}
            </span>
            <span className="hidden truncate text-xs text-[#4B5550] sm:block">
              {taglineBn}
            </span>
          </div>
        </Link>

        <nav
          aria-label="প্রধান মেনু"
          className="hidden items-center gap-1 lg:flex"
        >
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3.5 py-2 text-sm font-bold text-[#141917] transition-colors hover:bg-[#EDF6F2] hover:text-[#0B6B46]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/donate"
            className={buttonClasses("primary", "default", "hidden sm:inline-flex")}
          >
            <Heart className="h-4 w-4" aria-hidden="true" />
            দান করুন
          </Link>
          <MobileDrawer links={NAV_LINKS} brandName={brandBn} />
        </div>
      </div>
    </header>
  );
}
