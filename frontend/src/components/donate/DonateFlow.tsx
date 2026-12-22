"use client";

import { useState } from "react";

import { AmountSelector } from "@/components/donate/AmountSelector";
import { DonationForm } from "@/components/donate/DonationForm";
import { DonationReceipt } from "@/components/donate/DonationReceipt";
import { FundSelector } from "@/components/donate/FundSelector";
import { PaymentInstructions } from "@/components/donate/PaymentInstructions";
import { Card } from "@/components/ui/Card";
import type {
  CreateDonationResponse,
  DonationFrequency,
  FundWithStats,
  PaymentAccountsSetting,
  PaymentMethod,
} from "@/types/api";

export function DonateFlow({
  funds,
  accounts,
  initialFundSlug,
  initialAmount,
}: {
  funds: FundWithStats[];
  accounts: PaymentAccountsSetting;
  initialFundSlug?: string;
  initialAmount?: string;
}) {
  const matchedFund =
    funds.find(
      (f) =>
        initialFundSlug &&
        (f.slug === initialFundSlug || f.slug.includes(initialFundSlug)),
    ) ?? funds[0] ?? null;

  const [selectedFund, setSelectedFund] = useState<FundWithStats | null>(
    matchedFund,
  );
  const [frequency, setFrequency] = useState<DonationFrequency>("once");
  const [amount, setAmount] = useState<string>(
    initialAmount && Number(initialAmount) > 0 ? initialAmount : "1000",
  );
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("bkash");
  const [receipt, setReceipt] = useState<CreateDonationResponse | null>(null);

  if (receipt) {
    return (
      <DonationReceipt
        referenceCode={receipt.reference_code}
        fundTitle={selectedFund?.title_bn || "সাধারণ তহবিল"}
        amount={amount}
        frequency={frequency}
        paymentMethod={paymentMethod}
        messageBn={receipt.message_bn}
        onNewDonation={() => setReceipt(null)}
      />
    );
  }

  return (
    <Card className="mx-auto max-w-3xl space-y-6 p-5 sm:p-8">
      <FundSelector
        funds={funds}
        selectedFundId={selectedFund?.id ?? null}
        onSelect={setSelectedFund}
      />
      <AmountSelector
        frequency={frequency}
        onFrequencyChange={setFrequency}
        presets={selectedFund?.preset_amounts_json ?? []}
        amount={amount}
        onAmountChange={setAmount}
      />
      <PaymentInstructions
        accounts={accounts}
        selectedMethod={paymentMethod}
        onSelectMethod={setPaymentMethod}
      />
      <DonationForm
        fundId={selectedFund?.id ?? null}
        amount={amount}
        frequency={frequency}
        paymentMethod={paymentMethod}
        onSuccess={setReceipt}
      />
    </Card>
  );
}
