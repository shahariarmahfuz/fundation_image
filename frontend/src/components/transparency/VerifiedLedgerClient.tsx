"use client";

import { Printer, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/FormFields";
import {
  VERIFIED_ACTIVITIES,
  VILLAGES,
  type ActivityCategory,
} from "@/data/activities";
import { formatBnNumber, formatTaka } from "@/lib/format";

const CATEGORIES: ActivityCategory[] = [
  "কর্জে হাসানা",
  "বিবাহ সহায়তা",
  "চিকিৎসা সহায়তা",
  "ইফতার সামগ্রী",
  "বিধবা ও অসহায় সহায়তা",
  "শীতবস্ত্র",
  "শিক্ষা সহায়তা",
];

export function VerifiedLedgerClient() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("সব");
  const [village, setVillage] = useState("সব");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VERIFIED_ACTIVITIES.filter((item) => {
      if (category !== "সব" && item.category !== category) return false;
      if (village !== "সব" && item.village !== village) return false;
      if (q) {
        const hay =
          `${item.caseCode} ${item.category} ${item.village} ${item.areaDetail ?? ""} ${item.titleBn} ${item.summaryBn} ${item.dateLabel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [search, category, village]);

  const filteredTotal = useMemo(
    () => filtered.reduce((acc, item) => acc + item.amount, 0),
    [filtered],
  );

  const hasFilter = search.trim() !== "" || category !== "সব" || village !== "সব";

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#1F2937] bg-[#0B5D44] p-5 text-white">
          <p className="text-xs font-bold text-white/85">
            {hasFilter ? "ফিল্টারকৃত মোট ব্যয়" : "সর্বমোট বিতরণকৃত"}
          </p>
          <p className="mt-1.5 text-3xl font-bold tabular-nums">
            {formatTaka(filteredTotal)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-white p-5">
          <p className="text-xs font-bold text-[#4E5D58]">প্রদর্শিত এন্ট্রি</p>
          <p className="mt-1.5 text-3xl font-bold tabular-nums text-[#17211E]">
            {formatBnNumber(filtered.length)}টি
          </p>
        </div>
        <div className="rounded-2xl border border-[#1F2937] bg-[#EDF5F2] p-5">
          <p className="text-xs font-bold text-[#4E5D58]">মোট আওতাভুক্ত গ্রাম</p>
          <p className="mt-1.5 text-3xl font-bold tabular-nums text-[#0B5D44]">
            {formatBnNumber(VILLAGES.length)}টি
          </p>
        </div>
      </div>

      <div className="no-print flex flex-col gap-3 rounded-2xl border border-[#D1DBD7] bg-white p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4E5D58]"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="কোড, গ্রাম বা বিবরণ দিয়ে খুঁজুন..."
            className="pl-10"
            aria-label="লেজারে অনুসন্ধান করুন"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:w-[400px]">
          <Select
            aria-label="বিভাগ ফিল্টার"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="সব">সকল বিভাগ</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>

          <Select
            aria-label="গ্রাম ফিল্টার"
            value={village}
            onChange={(e) => setVillage(e.target.value)}
          >
            <option value="সব">সকল গ্রাম</option>
            {VILLAGES.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
            <option value="সব গ্রাম">সব গ্রাম (সম্মিলিত)</option>
          </Select>
        </div>

        <div className="flex gap-2">
          {hasFilter && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setSearch("");
                setCategory("সব");
                setVillage("সব");
              }}
            >
              রিসেট
            </Button>
          )}
          <Button variant="secondary" size="sm" onClick={() => window.print()}>
            <Printer className="h-4 w-4" aria-hidden="true" />
            প্রিন্ট
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[760px]">
          <thead>
            <tr>
              <th>ক্রমিক / কোড</th>
              <th>বিভাগ</th>
              <th>গ্রাম</th>
              <th>তারিখ / অবস্থা</th>
              <th>বিবরণ (সম্মানজনক গোপনীয়তা রক্ষিত)</th>
              <th className="text-right">পরিমাণ (৳)</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#4E5D58]">
                  আপনার অনুসন্ধানের সাথে মিলে এমন কোনো এন্ট্রি পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              filtered.map((item, idx) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap font-bold tabular-nums text-[#0B5D44]">
                    {formatBnNumber(idx + 1)} · {item.caseCode}
                  </td>
                  <td className="whitespace-nowrap">
                    <Badge variant={item.isRepeatLoan ? "solid" : "emerald"}>
                      {item.category}
                    </Badge>
                  </td>
                  <td className="whitespace-nowrap">
                    {item.village}
                    {item.areaDetail ? (
                      <div className="text-xs text-[#4E5D58]">
                        {item.areaDetail}
                      </div>
                    ) : null}
                  </td>
                  <td className="whitespace-nowrap text-xs text-[#4E5D58]">
                    {item.dateLabel}
                  </td>
                  <td>
                    <Link
                      href={`/activities/${item.slug}`}
                      className="font-bold text-[#17211E] hover:text-[#0B5D44] hover:underline"
                    >
                      {item.titleBn}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums">
                    {formatTaka(item.amount)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={5} className="text-right text-base">
                {hasFilter ? "ফিল্টারকৃত সর্বমোট:" : "সর্বমোট বিতরণকৃত:"}
              </th>
              <th className="whitespace-nowrap text-right text-base tabular-nums text-[#0B5D44]">
                {formatTaka(filteredTotal)}
              </th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}
