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
      <legend className="text-sm font-bold text-[#17211E]">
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
                  ? "border-[#0B5D44] bg-[#EDF5F2] text-[#084734] ring-1 ring-[#0B5D44]"
                  : "border-[#D1DBD7] bg-white text-[#17211E] hover:border-[#0B5D44]"
              }`}
            >
              <span className="text-sm font-bold">{fund.title_bn}</span>
              <span className="mt-0.5 line-clamp-1 text-xs text-[#4E5D58]">
                {fund.summary_bn}
              </span>
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
