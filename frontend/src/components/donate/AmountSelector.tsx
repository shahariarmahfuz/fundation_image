"use client";

import { FieldLabel, Input } from "@/components/ui/FormFields";
import { toBnDigits } from "@/lib/format";
import type { DonationFrequency } from "@/types/api";

const DEFAULT_PRESETS = [500, 1000, 2500, 5000];

const IMPACT_HINTS: Record<number, string> = {
  500: "একটি পরিবারের প্রাথমিক খাদ্য সহায়তা",
  1000: "একটি কম্বল বা মৌলিক ত্রাণ প্যাকেট",
  2500: "একটি পরিবারের সপ্তাহব্যাপী খাদ্যসামগ্রী",
  5000: "স্বাবলম্বীকরণ বা নলকূপ প্রকল্পে অংশগ্রহণ",
};

export function AmountSelector({
  frequency,
  onFrequencyChange,
  presets,
  amount,
  onAmountChange,
}: {
  frequency: DonationFrequency;
  onFrequencyChange: (f: DonationFrequency) => void;
  presets: number[];
  amount: string;
  onAmountChange: (val: string) => void;
}) {
  const numericPresets =
    Array.isArray(presets) && presets.length > 0
      ? presets.filter((n) => typeof n === "number" && n > 0)
      : DEFAULT_PRESETS;

  const currentNum = Number(amount);

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm font-bold text-[#141917]">
          ২. অনুদানের ধরন ও পরিমাণ নির্বাচন করুন
        </p>
        <div
          role="group"
          aria-label="অনুদানের ধরন"
          className="inline-grid w-full grid-cols-2 rounded-md border border-[#D5DBD7] bg-[#F7F8F7] p-1 sm:w-auto sm:min-w-[260px]"
        >
          {(
            [
              { value: "once", label: "এককালীন" },
              { value: "monthly", label: "মাসিক" },
            ] as const
          ).map((opt) => {
            const active = frequency === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => onFrequencyChange(opt.value)}
                className={`min-h-[44px] cursor-pointer rounded px-4 text-sm font-bold transition-colors ${
                  active
                    ? "bg-[#0B6B46] text-white"
                    : "text-[#141917] hover:text-[#0B6B46]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {numericPresets.map((preset) => {
          const active = currentNum === preset;
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={active}
              onClick={() => onAmountChange(String(preset))}
              className={`min-h-[48px] cursor-pointer rounded-md border px-3 py-2 text-center text-sm font-bold tabular-nums transition-colors ${
                active
                  ? "border-[#0B6B46] bg-[#0B6B46] text-white"
                  : "border-[#D5DBD7] bg-white text-[#141917] hover:border-[#0B6B46] hover:bg-[#EDF6F2]"
              }`}
            >
              ৳{toBnDigits(preset.toLocaleString("en-IN"))}
            </button>
          );
        })}
      </div>

      {IMPACT_HINTS[currentNum] && (
        <p className="rounded-md border border-[#0B6B46]/25 bg-[#EDF6F2] px-3.5 py-2 text-xs text-[#085437]">
          প্রভাব ধারণা: {IMPACT_HINTS[currentNum]}
        </p>
      )}

      <div>
        <FieldLabel htmlFor="donate-custom-amount" required>
          অন্যান্য পরিমাণ (বাংলাদেশি টাকা — ৳)
        </FieldLabel>
        <Input
          id="donate-custom-amount"
          type="number"
          min="1"
          step="0.01"
          inputMode="decimal"
          value={amount}
          onChange={(e) => onAmountChange(e.target.value)}
          placeholder="যেমন: 1500"
          className="tabular-nums"
          required
        />
      </div>
    </div>
  );
}
