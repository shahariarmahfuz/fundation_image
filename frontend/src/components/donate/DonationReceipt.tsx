"use client";

import { CheckCircle2, Printer } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Button, buttonClasses } from "@/components/ui/Button";
import { formatBdt, frequencyLabel, paymentMethodLabel } from "@/lib/format";
import type { DonationFrequency, PaymentMethod } from "@/types/api";

export function DonationReceipt({
  referenceCode,
  fundTitle,
  amount,
  frequency,
  paymentMethod,
  messageBn,
  onNewDonation,
}: {
  referenceCode: string;
  fundTitle: string;
  amount: string;
  frequency: DonationFrequency;
  paymentMethod: PaymentMethod;
  messageBn: string;
  onNewDonation: () => void;
}) {
  return (
    <div className="print-container mx-auto max-w-2xl rounded-xl border border-[#1F2937] bg-white p-6 sm:p-8">
      <div className="mb-6 flex flex-col items-center gap-3 text-center">
        <CheckCircle2 className="h-12 w-12 text-[#0B5D44]" aria-hidden="true" />
        <h2 className="text-2xl font-bold text-[#17211E]">
          অনুদানের তথ্য সফলভাবে গৃহীত হয়েছে
        </h2>
        <p className="max-w-lg text-sm leading-relaxed text-[#4E5D58]">
          {messageBn}
        </p>
        <Badge variant="neutral">যাচাইয়ের অপেক্ষায়</Badge>
      </div>

      <table className="ledger-table">
        <tbody>
          <tr>
            <th className="w-[42%]">রেফারেন্স কোড</th>
            <td className="font-bold tabular-nums text-[#0B5D44]">
              {referenceCode}
            </td>
          </tr>
          <tr>
            <th>তহবিল</th>
            <td>{fundTitle}</td>
          </tr>
          <tr>
            <th>পরিমাণ</th>
            <td className="font-bold tabular-nums">{formatBdt(amount, true)}</td>
          </tr>
          <tr>
            <th>ধরন</th>
            <td>{frequencyLabel(frequency)}</td>
          </tr>
          <tr>
            <th>পেমেন্ট মাধ্যম</th>
            <td>{paymentMethodLabel(paymentMethod)}</td>
          </tr>
          <tr>
            <th>অবস্থা</th>
            <td>যাচাইয়ের অপেক্ষায় (যাচাই শেষে স্বচ্ছতা খাতায় যুক্ত হবে)</td>
          </tr>
        </tbody>
      </table>

      <div className="no-print mt-6 flex flex-wrap items-center justify-center gap-3">
        <Button onClick={() => window.print()} variant="primary">
          <Printer className="h-4 w-4" aria-hidden="true" />
          রসিদ প্রিন্ট করুন
        </Button>
        <Link href="/activities" className={buttonClasses("outline")}>
          কার্যক্রমসমূহ দেখুন
        </Link>
        <Button onClick={onNewDonation} variant="ghost">
          আরেকটি অনুদান দিন
        </Button>
      </div>
    </div>
  );
}
