"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { FieldLabel, Input, Select } from "@/components/ui/FormFields";
import { toBnDigits } from "@/lib/format";
import type { FundWithStats } from "@/types/api";

const PRESETS = [500, 1000, 2500, 5000];

export function QuickDonateBar({ funds }: { funds: FundWithStats[] }) {
  const router = useRouter();
  const [fundSlug, setFundSlug] = useState(funds[0]?.slug || "general-fund");
  const [amount, setAmount] = useState("1000");
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const numeric = Number(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setError("অনুগ্রহ করে শূন্যের বেশি সঠিক টাকার পরিমাণ লিখুন।");
      return;
    }
    setError("");
    const qs = new URLSearchParams();
    if (fundSlug) qs.set("fund", fundSlug);
    qs.set("amount", String(numeric));
    router.push(`/donate?${qs.toString()}`);
  }

  return (
    <section
      aria-label="দ্রুত অনুদান"
      className="relative z-20 mx-auto -mt-10 max-w-6xl px-4 sm:-mt-12 sm:px-6"
    >
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-[#D5DBD7] bg-white p-4 shadow-md sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#0B6B46] sm:text-lg">
            দ্রুত অনুদান করুন
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {PRESETS.map((preset) => {
              const selected = Number(amount) === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setAmount(String(preset));
                    setError("");
                  }}
                  className={`min-h-[34px] rounded-md border px-3 text-xs font-bold transition-colors ${
                    selected
                      ? "border-[#0B6B46] bg-[#0B6B46] text-white"
                      : "border-[#D5DBD7] bg-[#F7F8F7] text-[#141917] hover:border-[#0B6B46] hover:text-[#0B6B46]"
                  }`}
                >
                  ৳{toBnDigits(preset.toLocaleString("en-IN"))}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1.4fr_1fr_auto] md:items-end">
          <div>
            <FieldLabel htmlFor="quick-fund">তহবিল নির্বাচন করুন</FieldLabel>
            <Select
              id="quick-fund"
              value={fundSlug}
              onChange={(e) => setFundSlug(e.target.value)}
            >
              {funds.length > 0 ? (
                funds.map((fund) => (
                  <option key={fund.id} value={fund.slug}>
                    {fund.title_bn}
                  </option>
                ))
              ) : (
                <option value="general-fund">সাধারণ তহবিল</option>
              )}
            </Select>
          </div>

          <div>
            <FieldLabel htmlFor="quick-amount">অনুদানের পরিমাণ (টাকা)</FieldLabel>
            <Input
              id="quick-amount"
              type="number"
              min="1"
              step="1"
              inputMode="numeric"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError("");
              }}
              placeholder="যেমন: 1000"
            />
          </div>

          <Button type="submit" size="lg" className="w-full md:w-auto">
            <Heart className="h-4 w-4" aria-hidden="true" />
            এগিয়ে যান
          </Button>
        </div>

        {error && (
          <p role="alert" className="mt-2 text-sm font-bold text-[#991B1B]">
            {error}
          </p>
        )}
      </form>
    </section>
  );
}
