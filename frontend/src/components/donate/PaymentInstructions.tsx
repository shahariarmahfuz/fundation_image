"use client";

import { Building2, Check, Copy, Smartphone } from "lucide-react";
import { useState } from "react";

import type { PaymentAccountsSetting, PaymentMethod } from "@/types/api";

const TABS: { id: PaymentMethod; label: string }[] = [
  { id: "bkash", label: "bKash" },
  { id: "nagad", label: "Nagad" },
  { id: "rocket", label: "Rocket" },
  { id: "bank", label: "Bank Transfer" },
];

export function PaymentInstructions({
  accounts,
  selectedMethod,
  onSelectMethod,
}: {
  accounts: PaymentAccountsSetting;
  selectedMethod: PaymentMethod;
  onSelectMethod: (method: PaymentMethod) => void;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  async function copyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      setCopiedKey(null);
    }
  }

  const mobileAccount =
    selectedMethod !== "bank" ? accounts[selectedMethod] : undefined;
  const bank = accounts.bank;

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-[#17211E]">
        ৩. পেমেন্ট মাধ্যম নির্বাচন করে নির্ধারিত নম্বরে অর্থ পাঠান
      </p>

      <div
        role="tablist"
        aria-label="পেমেন্ট মাধ্যম"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
      >
        {TABS.map((tab) => {
          const active = tab.id === selectedMethod;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectMethod(tab.id)}
              className={`min-h-[44px] cursor-pointer rounded-md border px-3 text-sm font-bold transition-colors ${
                active
                  ? "border-[#0B5D44] bg-[#0B5D44] text-white"
                  : "border-[#D1DBD7] bg-white text-[#17211E] hover:border-[#0B5D44] hover:bg-[#EDF5F2]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-[#1F2937] bg-[#EDF5F2] p-4">
        {selectedMethod !== "bank" ? (
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Smartphone
                className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D44]"
                aria-hidden="true"
              />
              <div>
                <p className="text-sm font-bold text-[#17211E]">
                  {mobileAccount?.label || selectedMethod.toUpperCase()} —{" "}
                  {mobileAccount?.account_type || "Personal / Send Money"}
                </p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0B5D44]">
                  {mobileAccount?.number || "01700-000000 (Demo)"}
                </p>
                <p className="mt-1 text-xs text-[#4E5D58]">
                  টাকা পাঠানোর পর প্রাপ্ত ট্রানজেকশন আইডি (TrxID) নিচের ফর্মে
                  উল্লেখ করুন।
                </p>
              </div>
            </div>
            {mobileAccount?.number && (
              <button
                type="button"
                onClick={() => copyText(selectedMethod, mobileAccount.number || "")}
                className="inline-flex min-h-[44px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md border border-[#0B5D44] bg-white px-4 text-sm font-bold text-[#0B5D44] hover:bg-[#0B5D44] hover:text-white"
              >
                {copiedKey === selectedMethod ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    নম্বর কপি
                  </>
                )}
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-2.5 text-sm text-[#17211E]">
            <div className="flex items-center gap-2 font-bold text-[#0B5D44]">
              <Building2 className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{bank?.label || "ব্যাংক ট্রান্সফার (Demo)"}</span>
            </div>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-xs text-[#4E5D58]">ব্যাংকের নাম</dt>
                <dd className="font-bold">{bank?.bank_name || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5D58]">অ্যাকাউন্টের নাম</dt>
                <dd className="font-bold">{bank?.account_name || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5D58]">অ্যাকাউন্ট নম্বর</dt>
                <dd className="flex flex-wrap items-center gap-2 font-bold tabular-nums">
                  <span>{bank?.account_number || "—"}</span>
                  {bank?.account_number && (
                    <button
                      type="button"
                      onClick={() => copyText("bank_acc", bank.account_number || "")}
                      className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded border border-[#0B5D44] bg-white px-2.5 text-xs font-bold text-[#0B5D44]"
                    >
                      {copiedKey === "bank_acc" ? "কপি হয়েছে" : "কপি"}
                    </button>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#4E5D58]">শাখা (Branch)</dt>
                <dd className="font-bold">{bank?.branch || "—"}</dd>
              </div>
              {bank?.routing_number && (
                <div>
                  <dt className="text-xs text-[#4E5D58]">রাউটিং নম্বর</dt>
                  <dd className="font-bold tabular-nums">{bank.routing_number}</dd>
                </div>
              )}
              {bank?.swift_code && (
                <div>
                  <dt className="text-xs text-[#4E5D58]">SWIFT Code</dt>
                  <dd className="font-bold tabular-nums">{bank.swift_code}</dd>
                </div>
              )}
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
