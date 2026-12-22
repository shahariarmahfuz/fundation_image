import { formatBdt, formatBnNumber } from "@/lib/format";
import type { TransparencySummary } from "@/types/api";

export function LedgerSummaryCards({
  summary,
}: {
  summary: TransparencySummary;
}) {
  const cards = [
    {
      label: "মোট সংগৃহীত (যাচাইকৃত)",
      value: formatBdt(summary.total_raised, true),
      sub: `${formatBnNumber(summary.verified_donation_count)}টি যাচাইকৃত অনুদান`,
    },
    {
      label: "মোট ব্যয়িত",
      value: formatBdt(summary.total_disbursed, true),
      sub: `${formatBnNumber(summary.disbursement_count)}টি ব্যয় খাত`,
    },
    {
      label: "অবশিষ্ট তহবিল",
      value: formatBdt(summary.available_balance, true),
      sub: "তাৎক্ষণিকভাবে হিসাবকৃত ব্যালেন্স",
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cards.map((card, i) => (
        <div
          key={card.label}
          className={`rounded-lg border border-[#171614] p-5 ${
            i === 2 ? "bg-[#0B6B46] text-white" : "bg-white text-[#141917]"
          }`}
        >
          <p
            className={`text-sm font-bold ${
              i === 2 ? "text-white/90" : "text-[#4B5550]"
            }`}
          >
            {card.label}
          </p>
          <p className="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">
            {card.value}
          </p>
          <p
            className={`mt-1 text-xs ${
              i === 2 ? "text-white/80" : "text-[#4B5550]"
            }`}
          >
            {card.sub}
          </p>
        </div>
      ))}
    </div>
  );
}
