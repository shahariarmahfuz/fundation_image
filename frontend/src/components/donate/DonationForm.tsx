"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { FieldLabel, Input, Textarea } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import type {
  CreateDonationResponse,
  DonationFrequency,
  PaymentMethod,
} from "@/types/api";

export function DonationForm({
  fundId,
  amount,
  frequency,
  paymentMethod,
  onSuccess,
}: {
  fundId: string | null;
  amount: string;
  frequency: DonationFrequency;
  paymentMethod: PaymentMethod;
  onSuccess: (receipt: CreateDonationResponse) => void;
}) {
  const [donorName, setDonorName] = useState("");
  const [donorContact, setDonorContact] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [transactionRef, setTransactionRef] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError("অনুগ্রহ করে শূন্যের বেশি সঠিক অনুদানের পরিমাণ লিখুন।");
      return;
    }
    if (!donorName.trim()) {
      setError("অনুগ্রহ করে দাতার নাম লিখুন।");
      return;
    }
    if (!donorContact.trim()) {
      setError("যাচাইয়ের জন্য মোবাইল নম্বর অথবা ইমেইল ঠিকানা লিখুন।");
      return;
    }
    if (!transactionRef.trim()) {
      setError("অনুগ্রহ করে ট্রানজেকশন আইডি (TrxID / রেফারেন্স) লিখুন।");
      return;
    }

    setSubmitting(true);
    try {
      const res = await clientRequest<CreateDonationResponse>("/api/donations", {
        method: "POST",
        body: JSON.stringify({
          fund_id: fundId,
          donor_name: donorName.trim(),
          donor_contact: donorContact.trim(),
          is_anonymous: isAnonymous,
          amount: parsedAmount.toFixed(2),
          frequency,
          payment_method: paymentMethod,
          transaction_ref: transactionRef.trim(),
          note: note.trim() || undefined,
        }),
      });
      onSuccess(res);
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError(
          err.message ||
            "এই ট্রানজেকশন আইডিটি (TrxID) ইতিমধ্যে জমা দেওয়া হয়েছে।",
        );
      } else if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("অনুদানের তথ্য জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 border-t border-[#D5DBD7] pt-5">
      <p className="text-sm font-bold text-[#141917]">
        ৪. আপনার ও ট্রানজেকশনের তথ্য জমা দিন
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor="donor-name" required>
            দাতার নাম
          </FieldLabel>
          <Input
            id="donor-name"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            placeholder="আপনার পূর্ণ নাম"
            maxLength={120}
            required
          />
        </div>
        <div>
          <FieldLabel htmlFor="donor-contact" required>
            মোবাইল নম্বর বা ইমেইল (গোপন থাকবে)
          </FieldLabel>
          <Input
            id="donor-contact"
            value={donorContact}
            onChange={(e) => setDonorContact(e.target.value)}
            placeholder="01XXXXXXXXX"
            maxLength={120}
            required
          />
        </div>
      </div>

      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-md border border-[#D5DBD7] bg-[#F7F8F7] px-3.5 py-2 text-sm text-[#141917]">
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          className="h-4 w-4 accent-[#0B6B46]"
        />
        <span>
          <strong>নাম প্রকাশে অনিচ্ছুক</strong> (স্বচ্ছতা খাতায় আপনার নাম গোপন
          রাখা হবে)
        </span>
      </label>

      <div>
        <FieldLabel htmlFor="donor-trx" required>
          ট্রানজেকশন আইডি (TrxID / ব্যাংক রেফারেন্স)
        </FieldLabel>
        <Input
          id="donor-trx"
          value={transactionRef}
          onChange={(e) => setTransactionRef(e.target.value)}
          placeholder="যেমন: BK9X4L2Q1M"
          maxLength={100}
          required
        />
        <p className="mt-1 text-xs text-[#4B5550]">
          আপনার ট্রানজেকশন আইডি ও যোগাযোগের নম্বর কখনোই জনসম্মুখে দেখানো হয় না।
        </p>
      </div>

      <div>
        <FieldLabel htmlFor="donor-note">মন্তব্য (ঐচ্ছিক)</FieldLabel>
        <Textarea
          id="donor-note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="বিশেষ কোনো নির্দেশনা বা দোয়ার অনুরোধ থাকলে লিখুন..."
          maxLength={500}
          className="min-h-[84px]"
        />
      </div>

      {error && <InlineAlert type="error" message={error} />}

      <Button type="submit" size="lg" disabled={submitting} className="w-full">
        {submitting ? "জমা হচ্ছে..." : "অনুদানের তথ্য জমা দিন"}
      </Button>
    </form>
  );
}
