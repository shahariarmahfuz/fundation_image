"use client";

import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import { formatBdt, formatBnDate } from "@/lib/format";
import type { DisbursementRecord, FundWithStats } from "@/types/api";

export function AdminDisbursementsClient() {
  const [items, setItems] = useState<DisbursementRecord[]>([]);
  const [funds, setFunds] = useState<FundWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<DisbursementRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [fundId, setFundId] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [categoryBn, setCategoryBn] = useState("");
  const [recipientBn, setRecipientBn] = useState("");
  const [amount, setAmount] = useState("");
  const [disbursedDate, setDisbursedDate] = useState(
    new Date().toISOString().slice(0, 10),
  );
  const [receiptUrl, setReceiptUrl] = useState("");
  const [notes, setNotes] = useState("");

  const loadData = useCallback(async () => {
    try {
      const [rows, fds] = await Promise.all([
        clientRequest<DisbursementRecord[]>("/api/admin/disbursements"),
        clientRequest<FundWithStats[]>("/api/admin/funds"),
      ]);
      setItems(rows);
      setFunds(fds);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "ব্যয় তালিকা লোড হয়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      clientRequest<DisbursementRecord[]>("/api/admin/disbursements"),
      clientRequest<FundWithStats[]>("/api/admin/funds"),
    ])
      .then(([rows, fds]) => {
        if (!active) return;
        setItems(rows);
        setFunds(fds);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError ? err.message : "ব্যয় তালিকা লোড হয়নি।",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openForm(item: DisbursementRecord | null) {
    setEditing(item);
    setFundId(item?.fund_id ?? "");
    setTitleBn(item?.title_bn ?? "");
    setCategoryBn(item?.category_bn ?? "");
    setRecipientBn(item?.recipient_summary_bn ?? "");
    setAmount(item?.amount ?? "");
    setDisbursedDate(
      item?.disbursed_date ?? new Date().toISOString().slice(0, 10),
    );
    setReceiptUrl(item?.receipt_url ?? "");
    setNotes(item?.notes ?? "");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const payload = {
      fund_id: fundId || null,
      title_bn: titleBn.trim(),
      category_bn: categoryBn.trim(),
      recipient_summary_bn: recipientBn.trim(),
      amount: Number(amount).toFixed(2),
      disbursed_date: disbursedDate,
      receipt_url: receiptUrl.trim() || null,
      notes: notes.trim() || null,
    };

    try {
      if (editing) {
        await clientRequest(`/api/admin/disbursements/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "ব্যয়ের এন্ট্রি হালনাগাদ হয়েছে।" });
      } else {
        await clientRequest("/api/admin/disbursements", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "নতুন ব্যয়ের এন্ট্রি যুক্ত হয়েছে।" });
      }
      setShowForm(false);
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে।",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("এই ব্যয়ের এন্ট্রি মুছে ফেলতে চান?")) return;
    try {
      await clientRequest(`/api/admin/disbursements/${id}`, {
        method: "DELETE",
      });
      setFeedback({ type: "success", message: "ব্যয়ের এন্ট্রি মুছে ফেলা হয়েছে।" });
      await loadData();
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "মুছে ফেলা যায়নি।",
      });
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#141917]">ব্যয়ের হিসাব</h1>
          <p className="text-sm text-[#4B5550]">
            এখানে যুক্ত প্রতিটি এন্ট্রি সরাসরি পাবলিক স্বচ্ছতা খাতায় প্রদর্শিত হবে।
          </p>
        </div>
        <Button onClick={() => openForm(null)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          নতুন ব্যয় যুক্ত করুন
        </Button>
      </div>

      {feedback && <InlineAlert type={feedback.type} message={feedback.message} />}

      {showForm && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-[#141917]">
            {editing ? "ব্যয়ের এন্ট্রি সম্পাদনা" : "নতুন ব্যয়ের এন্ট্রি"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="disb-title" required>
                  শিরোনাম
                </FieldLabel>
                <Input
                  id="disb-title"
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="disb-fund">তহবিল</FieldLabel>
                <Select
                  id="disb-fund"
                  value={fundId}
                  onChange={(e) => setFundId(e.target.value)}
                >
                  <option value="">নির্বাচন করুন (ঐচ্ছিক)</option>
                  {funds.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title_bn}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="disb-cat" required>
                  বিভাগ
                </FieldLabel>
                <Input
                  id="disb-cat"
                  value={categoryBn}
                  onChange={(e) => setCategoryBn(e.target.value)}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="disb-amount" required>
                  পরিমাণ (৳)
                </FieldLabel>
                <Input
                  id="disb-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="disb-date" required>
                  তারিখ
                </FieldLabel>
                <Input
                  id="disb-date"
                  type="date"
                  value={disbursedDate}
                  onChange={(e) => setDisbursedDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="disb-recipient" required>
                উপকারভোগী গ্রুপের সংক্ষিপ্ত বিবরণ
              </FieldLabel>
              <Input
                id="disb-recipient"
                value={recipientBn}
                onChange={(e) => setRecipientBn(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <FieldLabel htmlFor="disb-receipt">রসিদের URL (ঐচ্ছিক)</FieldLabel>
                <Input
                  id="disb-receipt"
                  value={receiptUrl}
                  onChange={(e) => setReceiptUrl(e.target.value)}
                  placeholder="https://..."
                />
              </div>
              <div>
                <FieldLabel htmlFor="disb-notes">নোট (ঐচ্ছিক)</FieldLabel>
                <Textarea
                  id="disb-notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="min-h-[44px]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving}>
                {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
              </Button>
              <Button variant="outline" onClick={() => setShowForm(false)}>
                বাতিল
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[760px]">
          <thead>
            <tr>
              <th>তারিখ</th>
              <th>শিরোনাম ও তহবিল</th>
              <th>উপকারভোগী</th>
              <th className="text-right">পরিমাণ</th>
              <th>কার্যক্রম</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#4B5550]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">
                    {formatBnDate(item.disbursed_date)}
                  </td>
                  <td>
                    <div className="font-bold">{item.title_bn}</div>
                    <div className="text-xs text-[#4B5550]">
                      {item.fund_title_bn || "সাধারণ"} · {item.category_bn}
                    </div>
                  </td>
                  <td>{item.recipient_summary_bn}</td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums">
                    {formatBdt(item.amount, true)}
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openForm(item)}>
                        সম্পাদনা
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(item.id)}
                        aria-label="মুছে ফেলুন"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
