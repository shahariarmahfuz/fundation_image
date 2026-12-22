"use client";

import { Printer } from "lucide-react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/FormFields";
import type { FundBreakdownRow } from "@/types/api";

const YEARS = ["2026", "2025", "2024"];

export function LedgerFilters({
  funds,
  categories,
  activeFund,
  activeCategory,
  activeYear,
}: {
  funds: FundBreakdownRow[];
  categories: string[];
  activeFund: string;
  activeCategory: string;
  activeYear: string;
}) {
  const router = useRouter();

  function applyFilter(next: {
    fund?: string;
    category?: string;
    year?: string;
  }) {
    const qs = new URLSearchParams();
    const f = next.fund ?? activeFund;
    const c = next.category ?? activeCategory;
    const y = next.year ?? activeYear;
    if (f) qs.set("fund", f);
    if (c) qs.set("category", c);
    if (y) qs.set("year", y);
    const query = qs.toString();
    router.push(`/transparency${query ? `?${query}` : ""}`);
  }

  return (
    <div className="no-print flex flex-col gap-3 rounded-lg border border-[#D5DBD7] bg-white p-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="grid flex-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="filter-fund"
            className="mb-1 block text-xs font-bold text-[#4B5550]"
          >
            তহবিল
          </label>
          <Select
            id="filter-fund"
            value={activeFund}
            onChange={(e) => applyFilter({ fund: e.target.value })}
          >
            <option value="">সকল তহবিল</option>
            {funds.map((f) => (
              <option key={f.slug} value={f.slug}>
                {f.title_bn}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="filter-category"
            className="mb-1 block text-xs font-bold text-[#4B5550]"
          >
            ব্যয়ের বিভাগ
          </label>
          <Select
            id="filter-category"
            value={activeCategory}
            onChange={(e) => applyFilter({ category: e.target.value })}
          >
            <option value="">সকল বিভাগ</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <label
            htmlFor="filter-year"
            className="mb-1 block text-xs font-bold text-[#4B5550]"
          >
            বছর
          </label>
          <Select
            id="filter-year"
            value={activeYear}
            onChange={(e) => applyFilter({ year: e.target.value })}
          >
            <option value="">সকল বছর</option>
            {YEARS.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {(activeFund || activeCategory || activeYear) && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push("/transparency")}
          >
            রিসেট
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => window.print()}
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          প্রিন্ট করুন
        </Button>
      </div>
    </div>
  );
}
