"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { Card } from "@/components/ui/Card";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import { formatBdt, formatBnNumber } from "@/lib/format";
import type {
  ActivityRecord,
  AdminDonationRecord,
  DisbursementRecord,
  MessageRecord,
} from "@/types/api";

export function AdminOverviewClient() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState({
    pendingCount: 0,
    verifiedTotal: 0,
    disbursedTotal: 0,
    publishedActivities: 0,
    unreadMessages: 0,
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      clientRequest<AdminDonationRecord[]>("/api/admin/donations"),
      clientRequest<DisbursementRecord[]>("/api/admin/disbursements"),
      clientRequest<ActivityRecord[]>("/api/admin/activities"),
      clientRequest<MessageRecord[]>("/api/admin/messages"),
    ])
      .then(([donations, disbursements, activities, messages]) => {
        if (!active) return;
        const pendingCount = donations.filter((d) => d.status === "pending").length;
        const verifiedTotal = donations
          .filter((d) => d.status === "verified")
          .reduce((acc, d) => acc + Number(d.amount || 0), 0);
        const disbursedTotal = disbursements.reduce(
          (acc, b) => acc + Number(b.amount || 0),
          0,
        );
        const publishedActivities = activities.filter((a) => a.is_published).length;
        const unreadMessages = messages.filter((m) => !m.is_read).length;

        setStats({
          pendingCount,
          verifiedTotal,
          disbursedTotal,
          publishedActivities,
          unreadMessages,
        });
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "ড্যাশবোর্ডের তথ্য লোড করা যায়নি।",
        );
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="text-sm text-[#4B5550]">পরিসংখ্যান লোড হচ্ছে...</p>;
  }

  const cards = [
    {
      label: "যাচাইয়ের অপেক্ষায় অনুদান",
      value: formatBnNumber(stats.pendingCount),
      href: "/admin/donations?status=pending",
      highlight: stats.pendingCount > 0,
    },
    {
      label: "যাচাইকৃত মোট সংগ্রহ",
      value: formatBdt(stats.verifiedTotal),
      href: "/admin/donations",
    },
    {
      label: "মোট ব্যয়িত অর্থ",
      value: formatBdt(stats.disbursedTotal),
      href: "/admin/disbursements",
    },
    {
      label: "প্রকাশিত কার্যক্রম",
      value: formatBnNumber(stats.publishedActivities),
      href: "/admin/activities",
    },
    {
      label: "অপঠিত বার্তা",
      value: formatBnNumber(stats.unreadMessages),
      href: "/admin/messages",
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#141917]">অ্যাডমিন ওভারভিউ</h1>
        <p className="text-sm text-[#4B5550]">
          তাৎক্ষণিক অনুদান যাচাই, ব্যয় পরিচালনা এবং কার্যক্রম প্রকাশের কেন্দ্র।
        </p>
      </header>

      {error && <InlineAlert type="error" message={error} />}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((c) => (
          <Link key={c.label} href={c.href}>
            <Card
              className={`h-full p-5 transition-colors hover:border-[#0B6B46] ${
                c.highlight ? "border-[#171614] bg-[#EDF6F2]" : ""
              }`}
            >
              <p className="text-xs font-bold text-[#4B5550]">{c.label}</p>
              <p className="mt-2 text-2xl font-bold tabular-nums text-[#0B6B46]">
                {c.value}
              </p>
            </Card>
          </Link>
        ))}
      </div>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-[#141917]">দ্রুত কাজ</h2>
        <div className="flex flex-wrap gap-3">
          {[
            { href: "/admin/donations", label: "অনুদান যাচাই করুন" },
            { href: "/admin/activities", label: "নতুন কার্যক্রম পোস্ট" },
            { href: "/admin/disbursements", label: "ব্যয়ের এন্ট্রি যোগ করুন" },
            { href: "/admin/funds", label: "তহবিল পরিচালনা" },
            { href: "/admin/settings", label: "পেমেন্ট ও সাইট সেটিংস" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex min-h-[42px] items-center rounded-md border border-[#D5DBD7] bg-white px-4 text-sm font-bold text-[#141917] hover:border-[#0B6B46] hover:bg-[#EDF6F2] hover:text-[#0B6B46]"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
