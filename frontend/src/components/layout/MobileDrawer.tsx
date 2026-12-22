"use client";

import { Heart, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import { buttonClasses } from "@/components/ui/Button";

export interface NavItem {
  href: string;
  label: string;
}

export function MobileDrawer({
  links,
  brandName,
}: {
  links: NavItem[];
  brandName: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
        className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-[#D5DBD7] bg-white text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#141917]/40"
          role="dialog"
          aria-modal="true"
          aria-label={brandName}
          onClick={() => setOpen(false)}
        >
          <div
            className="flex h-full w-[min(320px,86vw)] flex-col bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#D5DBD7] px-4 py-3">
              <span className="text-base font-bold text-[#0B6B46]">
                {brandName}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="মেনু বন্ধ করুন"
                className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D5DBD7] text-[#141917]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
              {links.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-md px-3.5 text-base font-bold transition-colors ${
                      active
                        ? "bg-[#EDF6F2] text-[#0B6B46]"
                        : "text-[#141917] hover:bg-[#F7F8F7]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[#D5DBD7] p-4">
              <Link
                href="/donate"
                onClick={() => setOpen(false)}
                className={buttonClasses("primary", "default", "w-full")}
              >
                <Heart className="h-4 w-4" aria-hidden="true" />
                দান করুন
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
