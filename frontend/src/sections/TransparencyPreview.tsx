import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { getRecentActivities, getTotalDistributed } from "@/data/activities";
import { formatTaka } from "@/lib/format";

export function TransparencyPreview() {
  const recent = getRecentActivities(6);
  const total = getTotalDistributed();

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
      <div className="space-y-6 rounded-2xl border border-[#D1DBD7] bg-white p-5 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-1">
            <p className="text-sm font-bold text-[#0B5D44]">স্বচ্ছতার হিসাব</p>
            <h2 className="text-2xl font-bold text-[#17211E] sm:text-3xl">
              সাম্প্রতিক ৬টি যাচাইকৃত ব্যয়
            </h2>
          </div>
          <Link
            href="/transparency"
            className={buttonClasses("primary", "default")}
          >
            সম্পূর্ণ হিসাব দেখুন ({formatTaka(total)})
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="ledger-table min-w-[640px]">
            <thead>
              <tr>
                <th>কোড</th>
                <th>বিভাগ</th>
                <th>গ্রাম</th>
                <th>বিবরণ</th>
                <th className="text-right">পরিমাণ</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap font-bold tabular-nums text-[#0B5D44]">
                    {item.caseCode}
                  </td>
                  <td className="whitespace-nowrap font-bold">{item.category}</td>
                  <td className="whitespace-nowrap">{item.village}</td>
                  <td>
                    <Link
                      href={`/activities/${item.slug}`}
                      className="hover:text-[#0B5D44] hover:underline"
                    >
                      {item.titleBn}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums">
                    {formatTaka(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
