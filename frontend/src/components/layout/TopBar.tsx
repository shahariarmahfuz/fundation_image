import { Mail, Phone } from "lucide-react";
import Link from "next/link";

import type { SiteSettingsMap } from "@/types/api";

export function TopBar({ settings }: { settings: SiteSettingsMap }) {
  const helpline = settings.contact?.helpline || "+880 1700-000000 (Demo)";
  const email = settings.contact?.email || "info@bhratritya.example";

  return (
    <div className="no-print border-b border-[#063724] bg-[#063724] text-xs text-white/95">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 sm:px-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="inline-flex items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>হেল্পলাইন: {helpline}</span>
          </span>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{email}</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/transparency"
            className="underline-offset-2 hover:underline"
          >
            স্বচ্ছতা খাতা
          </Link>
          <span aria-hidden="true" className="text-white/40">
            |
          </span>
          <Link
            href="/contact?type=volunteer"
            className="underline-offset-2 hover:underline"
          >
            স্বেচ্ছাসেবক হন
          </Link>
        </div>
      </div>
    </div>
  );
}
