"use client";

import { Heart, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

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

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const drawer =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex justify-end bg-[#17211E]/50"
            role="dialog"
            aria-modal="true"
            aria-label={brandName}
            onClick={() => setOpen(false)}
          >
            <div
              className="flex h-dvh w-[min(320px,86vw)] flex-col bg-white shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex shrink-0 items-center justify-between border-b border-[#D1DBD7] px-4 py-3.5">
                <span className="truncate text-base font-bold text-[#0B5D44]">
                  {brandName}
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="মেনু বন্ধ করুন"
                  className="inline-flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[#D1DBD7] text-[#17211E] hover:border-[#0B5D44] hover:text-[#0B5D44]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <nav
                aria-label="মোবাইল মেনু"
                className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-3 py-4"
              >
                {links.map((item) => {
                  const basePath = item.href.split("#")[0] || "/";
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : !item.href.includes("#") && pathname.startsWith(basePath);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex min-h-[46px] items-center rounded-lg px-3.5 text-base font-bold transition-colors ${
                        active
                          ? "bg-[#EDF5F2] text-[#0B5D44]"
                          : "text-[#17211E] hover:bg-[#F8FAF9]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="shrink-0 border-t border-[#D1DBD7] bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <Link
                  href="/donate"
                  onClick={() => setOpen(false)}
                  className={buttonClasses("primary", "default", "w-full")}
                >
                  <Heart className="h-4 w-4" aria-hidden="true" />
                  সহায়তা করুন
                </Link>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "মেনু বন্ধ করুন" : "মেনু খুলুন"}
        className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-[#D1DBD7] bg-white text-[#17211E] hover:border-[#0B5D44] hover:text-[#0B5D44]"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>
      {drawer}
    </div>
  );
}
