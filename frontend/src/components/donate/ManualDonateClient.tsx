"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Check, Copy, Heart, Smartphone } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { SITE_CONFIG } from "@/config/site";
import { ApiError, clientRequest } from "@/lib/api";
import { formatTaka, paymentMethodLabel } from "@/lib/format";
import type {
  CreateDonationResponse,
  FundWithStats,
  PaymentAccountsSetting,
  PaymentMethod,
} from "@/types/api";

const donationSchema = z.object({
  donorName: z.string().trim().min(2, "দাতার নাম কমপক্ষে ২ অক্ষরের হতে হবে।").max(120),
  donorContact: z
    .string()
    .trim()
    .min(6, "সঠিক মোবাইল নম্বর অথবা ইমেইল লিখুন।")
    .max(120),
  amount: z
    .string()
    .trim()
    .refine((v) => {
      const n = Number(v);
      return Number.isFinite(n) && n >= 10;
    }, "কমপক্ষে ১০৳ অনুদান প্রদান করুন।"),
  frequency: z.enum(["once", "monthly"]),
  isAnonymous: z.boolean(),
  transactionRef: z
    .string()
    .trim()
    .min(4, "সঠিক ট্রানজেকশন আইডি (TrxID) লিখুন।")
    .max(100),
  note: z.string().max(500).optional(),
});

type DonationFormValues = z.infer<typeof donationSchema>;

const PRESETS = [500, 1000, 2500, 5000];
const METHODS: { id: PaymentMethod; label: string }[] = [
  { id: "bkash", label: "বিকাশ" },
  { id: "nagad", label: "নগদ" },
  { id: "rocket", label: "রকেট" },
  { id: "bank", label: "ব্যাংক" },
];

export function ManualDonateClient({
  funds,
  liveAccounts,
  initialFundSlug,
  initialAmount,
}: {
  funds: FundWithStats[];
  liveAccounts?: PaymentAccountsSetting;
  initialFundSlug?: string;
  initialAmount?: string;
}) {
  const defaultFund =
    funds.find((f) => initialFundSlug && f.slug.includes(initialFundSlug)) ??
    funds[0] ??
    null;

  const [selectedFundId, setSelectedFundId] = useState<string>(defaultFund?.id ?? "");
  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<DonationFormValues>({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      donorName: "",
      donorContact: "",
      amount: initialAmount && Number(initialAmount) > 0 ? initialAmount : "1000",
      frequency: "once",
      isAnonymous: false,
      transactionRef: "",
      note: "",
    },
  });

  const currentAmount = Number(watch("amount"));

  const accounts = {
    bkash: {
      label: liveAccounts?.bkash?.label || SITE_CONFIG.paymentAccounts.bkash.label_bn,
      type: liveAccounts?.bkash?.account_type || SITE_CONFIG.paymentAccounts.bkash.accountType,
      number: liveAccounts?.bkash?.number || SITE_CONFIG.paymentAccounts.bkash.number,
      placeholder: !liveAccounts?.bkash?.number,
    },
    nagad: {
      label: liveAccounts?.nagad?.label || SITE_CONFIG.paymentAccounts.nagad.label_bn,
      type: liveAccounts?.nagad?.account_type || SITE_CONFIG.paymentAccounts.nagad.accountType,
      number: liveAccounts?.nagad?.number || SITE_CONFIG.paymentAccounts.nagad.number,
      placeholder: !liveAccounts?.nagad?.number,
    },
    rocket: {
      label: liveAccounts?.rocket?.label || SITE_CONFIG.paymentAccounts.rocket.label_bn,
      type: liveAccounts?.rocket?.account_type || SITE_CONFIG.paymentAccounts.rocket.accountType,
      number: liveAccounts?.rocket?.number || SITE_CONFIG.paymentAccounts.rocket.number,
      placeholder: !liveAccounts?.rocket?.number,
    },
    bank: {
      bankName: liveAccounts?.bank?.bank_name || SITE_CONFIG.paymentAccounts.bank.bankName,
      accountName: liveAccounts?.bank?.account_name || SITE_CONFIG.paymentAccounts.bank.accountName,
      accountNumber:
        liveAccounts?.bank?.account_number || SITE_CONFIG.paymentAccounts.bank.accountNumber,
      branch: liveAccounts?.bank?.branch || SITE_CONFIG.paymentAccounts.bank.branch,
      routing: liveAccounts?.bank?.routing_number || SITE_CONFIG.paymentAccounts.bank.routingNumber,
    },
  };

  async function handleCopy(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      toast.success("নম্বর কপি করা হয়েছে!");
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error("কপি করা সম্ভব হয়নি। দয়া করে ম্যানুয়ালি কপি করুন।");
    }
  }

  async function onSubmit(values: DonationFormValues) {
    try {
      const res = await clientRequest<CreateDonationResponse>("/api/donations", {
        method: "POST",
        body: JSON.stringify({
          fund_id: selectedFundId || null,
          donor_name: values.donorName,
          donor_contact: values.donorContact,
          is_anonymous: values.isAnonymous,
          amount: Number(values.amount).toFixed(2),
          frequency: values.frequency,
          payment_method: method,
          transaction_ref: values.transactionRef,
          note: values.note?.trim() || undefined,
        }),
      });
      setSubmittedRef(res.reference_code);
      toast.success(res.message_bn || "অনুদানের তথ্য সফলভাবে জমা হয়েছে!");
      reset();
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "অনুদানের তথ্য জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
      );
    }
  }

  if (submittedRef) {
    return (
      <Card className="mx-auto max-w-2xl space-y-4 border-[#1F2937] p-6 text-center sm:p-8">
        <Badge variant="emerald">যাচাইয়ের অপেক্ষায়</Badge>
        <h2 className="text-2xl font-bold text-[#17211E]">
          জাযাকাল্লাহু খাইরান! তথ্য জমা হয়েছে
        </h2>
        <p className="text-sm text-[#4E5D58]">
          আপনার রেফারেন্স কোড:{" "}
          <strong className="tabular-nums text-[#0B5D44]">{submittedRef}</strong>
        </p>
        <p className="text-sm text-[#4E5D58]">
          অ্যাডমিন প্যানেলে ট্রানজেকশন আইডি যাচাই সম্পন্ন হলে তা স্বচ্ছতা খাতায়
          যুক্ত করা হবে।
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Button onClick={() => setSubmittedRef(null)}>
            আরেকটি সহায়তা জমা দিন
          </Button>
          <Button variant="outline" onClick={() => window.print()}>
            প্রিন্ট করুন
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className="mx-auto max-w-3xl space-y-6 p-5 sm:p-8">
      <div className="space-y-2.5">
        <p className="text-sm font-bold text-[#17211E]">
          ১. পেমেন্ট মাধ্যম নির্বাচন করে নির্ধারিত নম্বরে অর্থ পাঠান
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {METHODS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMethod(m.id)}
              className={`min-h-[44px] cursor-pointer rounded-lg border px-3 text-sm font-bold transition-colors ${
                method === m.id
                  ? "border-[#0B5D44] bg-[#0B5D44] text-white"
                  : "border-[#D1DBD7] bg-white text-[#17211E] hover:border-[#0B5D44] hover:bg-[#EDF5F2]"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#1F2937] bg-[#EDF5F2] p-4">
          {method !== "bank" ? (
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-[#17211E]">
                    {accounts[method].label} — {accounts[method].type}
                  </p>
                  <p className="mt-0.5 text-lg font-bold tabular-nums text-[#0B5D44]">
                    {accounts[method].number}
                  </p>
                  {accounts[method].placeholder && (
                    <p className="mt-1 text-xs text-[#4E5D58]">
                      প্লেসহোল্ডার নম্বর — লাইভ করার আগে `src/config/site.ts` বা
                      অ্যাডমিন সেটিংসে আসল নম্বর বসান।
                    </p>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                onClick={() => handleCopy(method, accounts[method].number)}
              >
                {copiedKey === method ? (
                  <>
                    <Check className="h-4 w-4 text-[#0B5D44]" aria-hidden="true" />
                    কপি হয়েছে
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    কপি করুন
                  </>
                )}
              </Button>
            </div>
          ) : (
            <div className="space-y-2 text-sm">
              <p className="flex items-center gap-2 font-bold text-[#0B5D44]">
                <Building2 className="h-4 w-4" aria-hidden="true" />
                ব্যাংক ট্রান্সফার তথ্য
              </p>
              <dl className="grid gap-2 sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-[#4E5D58]">ব্যাংক</dt>
                  <dd className="font-bold">{accounts.bank.bankName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E5D58]">অ্যাকাউন্ট নাম</dt>
                  <dd className="font-bold">{accounts.bank.accountName}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E5D58]">অ্যাকাউন্ট নম্বর</dt>
                  <dd className="font-bold tabular-nums">{accounts.bank.accountNumber}</dd>
                </div>
                <div>
                  <dt className="text-xs text-[#4E5D58]">শাখা / রাউটিং</dt>
                  <dd className="font-bold">
                    {accounts.bank.branch} ({accounts.bank.routing})
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 border-t border-[#D1DBD7] pt-5">
        <p className="text-sm font-bold text-[#17211E]">
          ২. সহায়তার পরিমাণ ও ট্রানজেকশন আইডি (TrxID) জমা দিন
        </p>

        {funds.length > 0 && (
          <div>
            <FieldLabel htmlFor="donate-fund">খাত / তহবিল</FieldLabel>
            <Select
              id="donate-fund"
              value={selectedFundId}
              onChange={(e) => setSelectedFundId(e.target.value)}
            >
              {funds.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.title_bn}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setValue("amount", String(preset), { shouldValidate: true })}
              className={`min-h-[44px] cursor-pointer rounded-lg border text-sm font-bold tabular-nums transition-colors ${
                currentAmount === preset
                  ? "border-[#0B5D44] bg-[#0B5D44] text-white"
                  : "border-[#D1DBD7] bg-[#F8FAF9] text-[#17211E] hover:border-[#0B5D44]"
              }`}
            >
              {formatTaka(preset)}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="amount" required>
              পরিমাণ (৳)
            </FieldLabel>
            <Input id="amount" type="number" min="10" step="0.01" {...register("amount")} />
            {errors.amount && (
              <p className="mt-1 text-xs font-bold text-[#991B1B]">{errors.amount.message}</p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="frequency">সহায়তার ধরন</FieldLabel>
            <Select id="frequency" {...register("frequency")}>
              <option value="once">এককালীন</option>
              <option value="monthly">মাসিক</option>
            </Select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="donorName" required>
              আপনার নাম
            </FieldLabel>
            <Input id="donorName" {...register("donorName")} placeholder="পূর্ণ নাম" />
            {errors.donorName && (
              <p className="mt-1 text-xs font-bold text-[#991B1B]">{errors.donorName.message}</p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="donorContact" required>
              মোবাইল নম্বর / ইমেইল (গোপন থাকবে)
            </FieldLabel>
            <Input id="donorContact" {...register("donorContact")} placeholder="01XXXXXXXXX" />
            {errors.donorContact && (
              <p className="mt-1 text-xs font-bold text-[#991B1B]">
                {errors.donorContact.message}
              </p>
            )}
          </div>
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-lg border border-[#D1DBD7] bg-[#F8FAF9] px-3.5 py-2 text-sm">
          <input type="checkbox" {...register("isAnonymous")} className="h-4 w-4 accent-[#0B5D44]" />
          <span>
            <strong>নাম প্রকাশে অনিচ্ছুক</strong> (স্বচ্ছতা খাতায় নাম গোপন থাকবে)
          </span>
        </label>

        <div>
          <FieldLabel htmlFor="transactionRef" required>
            {paymentMethodLabel(method)} ট্রানজেকশন আইডি (TrxID)
          </FieldLabel>
          <Input
            id="transactionRef"
            {...register("transactionRef")}
            placeholder="যেমন: BK9X4L2Q1M"
          />
          {errors.transactionRef && (
            <p className="mt-1 text-xs font-bold text-[#991B1B]">
              {errors.transactionRef.message}
            </p>
          )}
        </div>

        <div>
          <FieldLabel htmlFor="note">মন্তব্য (ঐচ্ছিক)</FieldLabel>
          <Textarea
            id="note"
            {...register("note")}
            placeholder="কোনো বিশেষ খাত বা দোয়ার অনুরোধ থাকলে লিখুন..."
            className="min-h-[84px]"
          />
        </div>

        <Button type="submit" size="lg" disabled={isSubmitting} className="w-full">
          <Heart className="h-4 w-4" aria-hidden="true" />
          {isSubmitting ? "জমা হচ্ছে..." : "ট্রানজেকশন তথ্য জমা দিন"}
        </Button>
      </form>
    </Card>
  );
}
