"use client";

import type { FundWithStats } from "@/types/api";

export function FundSelector({
  funds,
  selectedFundId,
  onSelect,
}: {
  funds: FundWithStats[];
  selectedFundId: string | null;
  onSelect: (fund: FundWithStats) => void;
}) {
  return (
    <fieldset className="space-y-2.5">
      <legend className="text-sm font-bold text-[#141917]">
        ১. অনুদানের তহবিল নির্বাচন করুন
      </legend>
      <div className="grid gap-2.5 sm:grid-cols-2">
        {funds.map((fund) => {
          const active = fund.id === selectedFundId;
          return (
            <button
              key={fund.id}
              type="button"
              onClick={() => onSelect(fund)}
              aria-pressed={active}
              className={`flex min-h-[48px] cursor-pointer flex-col items-start rounded-md border px-3.5 py-2.5 text-left transition-colors ${
                active
                  ? "border-[#0B6B46] bg-[#EDF6F2] text-[#085437] ring-1 ring-[#0B6B46]"
                  : "border-[#D5DBD7] bg-white text-[#141917] hover:border-[#0B6B46]"
              }`}
            >
              <span className="text-sm font-bold">{fund.title_bn}</span>
              <span className="mt-0.5 line-clamp-1 text-xs text-[#4B5550]">
                {fund.summary_bn}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
