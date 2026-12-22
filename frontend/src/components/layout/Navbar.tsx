import { Heart } from "lucide-react";
import Link from "next/link";

import { BrandLogo } from "@/components/BrandLogo";
import { MobileDrawer, type NavItem } from "@/components/layout/MobileDrawer";
import { buttonClasses } from "@/components/ui/Button";
import { SITE_CONFIG } from "@/config/site";

const NAV_LINKS: NavItem[] = [
  { href: "/", label: "হোম" },
  { href: "/activities", label: "আমাদের কাজ" },
  { href: "/transparency", label: "স্বচ্ছতার হিসাব" },
  { href: "/#qard-e-hasana", label: "কর্জে হাসানা" },
  { href: "/contact", label: "যোগাযোগ" },
];

export function Navbar({ hasLogoFile }: { hasLogoFile: boolean }) {
  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#D1DBD7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <BrandLogo hasLogoFile={hasLogoFile} />
          <div className="min-w-0 leading-tight">
            <span className="block truncate text-base font-bold text-[#0B5D44] sm:text-lg">
              {SITE_CONFIG.nameBn}
            </span>
            <span className="hidden truncate text-xs text-[#4E5D58] sm:block">
              {SITE_CONFIG.locationShortBn}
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
              className="rounded-lg px-3.5 py-2 text-sm font-bold text-[#17211E] transition-colors hover:bg-[#EDF5F2] hover:text-[#0B5D44]"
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
            সহায়তা করুন
          </Link>
          <MobileDrawer links={NAV_LINKS} brandName={SITE_CONFIG.nameBn} />
        </div>
      </div>
    </header>
  );
}
