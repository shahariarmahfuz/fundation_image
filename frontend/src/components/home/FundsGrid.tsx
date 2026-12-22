import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { buttonClasses } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatBdt, pickFundImage } from "@/lib/format";
import type { FundWithStats } from "@/types/api";

export function FundsGrid({ funds }: { funds: FundWithStats[] }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-bold text-[#0B6B46]">আমাদের খাতসমূহ</p>
          <h2 className="mt-1 text-2xl font-bold text-[#141917] sm:text-3xl">
            অনুদানের তহবিলসমূহ
          </h2>
        </div>
        <Link
          href="/donate"
          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B6B46] hover:text-[#085437] hover:underline"
        >
          সব তহবিলে দান করুন
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {funds.length === 0 ? (
        <Card className="p-8 text-center text-[#4B5550]">
          বর্তমানে তহবিলের তথ্য লোড হচ্ছে না। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {funds.map((fund) => {
            const raised = Number(fund.raised_amount || 0);
            const target = fund.target_amount ? Number(fund.target_amount) : 0;
            const pct =
              target > 0 ? Math.min(100, Math.round((raised / target) * 100)) : 0;

            return (
              <Card
                key={fund.id}
                className="flex flex-col overflow-hidden transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EDF6F2]">
                  <img
                    src={pickFundImage(fund.slug, fund.cover_image_url)}
                    alt={fund.title_bn}
                    className="h-full w-full object-cover"
                    loading="lazy"
                  />
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-xl font-bold text-[#141917]">
                    <Link
                      href={`/funds/${fund.slug}`}
                      className="hover:text-[#0B6B46]"
                    >
                      {fund.title_bn}
                    </Link>
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4B5550]">
                    {fund.summary_bn}
                  </p>

                  {target > 0 && (
                    <div className="mt-4 space-y-1.5">
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EDF6F2]">
                        <div
                          className="h-full rounded-full bg-[#0B6B46]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-xs tabular-nums text-[#4B5550]">
                        <span>সংগৃহীত: {formatBdt(fund.raised_amount)}</span>
                        <span>লক্ষ্য: {formatBdt(fund.target_amount)}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-5 flex items-center gap-2.5">
                    <Link
                      href={`/donate?fund=${encodeURIComponent(fund.slug)}`}
                      className={buttonClasses("primary", "default", "flex-1")}
                    >
                      দান করুন
                    </Link>
                    <Link
                      href={`/funds/${fund.slug}`}
                      className={buttonClasses("outline", "default")}
                    >
                      বিস্তারিত
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
