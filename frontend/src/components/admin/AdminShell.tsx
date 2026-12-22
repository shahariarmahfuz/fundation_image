"use client";

import {
  FileText,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  ReceiptText,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { Button } from "@/components/ui/Button";
import { clientRequest } from "@/lib/api";
import type { AdminPublic, AuthResponse } from "@/types/api";

const ADMIN_NAV = [
  { href: "/admin", label: "ওভারভিউ", icon: LayoutDashboard },
  { href: "/admin/donations", label: "অনুদান যাচাই", icon: HandCoins },
  { href: "/admin/activities", label: "কার্যক্রম", icon: FileText },
  { href: "/admin/funds", label: "তহবিলসমূহ", icon: Wallet },
  { href: "/admin/disbursements", label: "ব্যয়ের হিসাব", icon: ReceiptText },
  { href: "/admin/messages", label: "বার্তাসমূহ", icon: MessageSquare },
  { href: "/admin/settings", label: "সেটিংস", icon: Settings },
];

export function AdminShell({
  children,
  hasLogoFile,
}: {
  children: ReactNode;
  hasLogoFile: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [admin, setAdmin] = useState<AdminPublic | null>(null);
  const [checking, setChecking] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    let active = true;
    clientRequest<AuthResponse>("/api/admin/me")
      .then((res) => {
        if (active) {
          setAdmin(res.admin);
          setChecking(false);
        }
      })
      .catch(() => {
        if (active) {
          router.replace("/admin/login");
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function handleLogout() {
    try {
      await clientRequest("/api/admin/logout", { method: "POST" });
    } finally {
      router.replace("/admin/login");
    }
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAF9] text-sm font-bold text-[#4E5D58]">
        অ্যাডমিন সেশন যাচাই হচ্ছে...
      </div>
    );
  }

  const navContent = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-[#D1DBD7] px-4 py-4">
        <BrandLogo hasLogoFile={hasLogoFile} size="sm" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#0B5D44]">
            ভ্রাতৃত্ব ফাউন্ডেশন
          </p>
          <p className="truncate text-xs text-[#4E5D58]">অ্যাডমিন প্যানেল</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setDrawerOpen(false)}
              className={`flex min-h-[42px] items-center gap-2.5 rounded-md px-3 text-sm font-bold transition-colors ${
                active
                  ? "bg-[#0B5D44] text-white"
                  : "text-[#17211E] hover:bg-[#EDF5F2] hover:text-[#0B5D44]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-[#D1DBD7] p-4">
        <div className="text-xs text-[#4E5D58]">
          <p className="truncate font-bold text-[#17211E]">{admin?.name}</p>
          <p className="truncate">{admin?.email}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleLogout}
          className="w-full"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
          লগআউট
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F8FAF9]">
      <aside className="hidden w-64 shrink-0 border-r border-[#D1DBD7] bg-white lg:block">
        {navContent}
      </aside>

      {drawerOpen && (
        <div
          className="fixed inset-0 z-[100] flex bg-[#17211E]/50 lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="flex h-dvh w-64 flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 justify-end border-b border-[#D1DBD7] p-2">
              <button
                type="button"
                aria-label="মেনু বন্ধ করুন"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-[#D1DBD7] text-[#17211E]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="min-h-0 flex-1">{navContent}</div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-[#D1DBD7] bg-white px-4 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="মেনু খুলুন"
              className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#D1DBD7] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href="/" className="text-sm font-bold text-[#0B5D44] hover:underline">
              ← মূল ওয়েবসাইট দেখুন
            </Link>
          </div>
          <span className="hidden text-xs text-[#4E5D58] sm:inline">
            সুরক্ষিত HttpOnly সেশন সক্রিয়
          </span>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
