"use client";

import { Check, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import {
  donationStatusLabel,
  formatBdt,
  formatBnDate,
  paymentMethodLabel,
} from "@/lib/format";
import type { AdminDonationRecord, DonationStatus } from "@/types/api";

const TABS: { value: string; label: string }[] = [
  { value: "pending", label: "অপেক্ষমাণ" },
  { value: "verified", label: "যাচাইকৃত" },
  { value: "rejected", label: "বাতিল" },
  { value: "all", label: "সবগুলো" },
];

export function AdminDonationsClient() {
  const [statusFilter, setStatusFilter] = useState("pending");
  const [items, setItems] = useState<AdminDonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadDonations = useCallback(async (tab: string) => {
    try {
      const qs = tab === "all" ? "" : `?status=${tab}`;
      const rows = await clientRequest<AdminDonationRecord[]>(
        `/api/admin/donations${qs}`,
      );
      setItems(rows);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "অনুদান তালিকা লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const qs = statusFilter === "all" ? "" : `?status=${statusFilter}`;
    clientRequest<AdminDonationRecord[]>(`/api/admin/donations${qs}`)
      .then((rows) => {
        if (!active) return;
        setItems(rows);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError
              ? err.message
              : "অনুদান তালিকা লোড করা যায়নি।",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [statusFilter]);

  async function handleStatusUpdate(id: string, status: "verified" | "rejected") {
    setBusyId(id);
    setFeedback(null);
    try {
      await clientRequest<AdminDonationRecord>(`/api/admin/donations/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setFeedback({
        type: "success",
        message:
          status === "verified"
            ? "অনুদানটি সফলভাবে যাচাই করা হয়েছে এবং স্বচ্ছতা খাতায় যুক্ত হয়েছে।"
            : "অনুদানটি বাতিল হিসেবে চিহ্নিত করা হয়েছে।",
      });
      await loadDonations(statusFilter);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError
            ? err.message
            : "স্ট্যাটাস হালনাগাদ করা যায়নি।",
      });
    } finally {
      setBusyId(null);
    }
  }

  function badgeVariant(status: DonationStatus) {
    if (status === "verified") return "emerald";
    if (status === "rejected") return "danger";
    return "neutral";
  }

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-[#17211E]">অনুদান যাচাই ও ব্যবস্থাপনা</h1>
        <p className="text-sm text-[#4E5D58]">
          কেবল অ্যাডমিন প্যানেলেই দাতার মোবাইল নম্বর ও ট্রানজেকশন আইডি দেখা যায়।
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => {
                setLoading(true);
                setFeedback(null);
                setStatusFilter(tab.value);
              }}
              className={`min-h-[40px] cursor-pointer rounded-md border px-4 text-sm font-bold transition-colors ${
                active
                  ? "border-[#0B5D44] bg-[#0B5D44] text-white"
                  : "border-[#D1DBD7] bg-white text-[#17211E] hover:border-[#0B5D44]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {feedback && <InlineAlert type={feedback.type} message={feedback.message} />}

      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[920px]">
          <thead>
            <tr>
              <th>রেফারেন্স ও তারিখ</th>
              <th>দাতার তথ্য</th>
              <th>তহবিল</th>
              <th>মাধ্যম ও TrxID</th>
              <th className="text-right">পরিমাণ</th>
              <th>অবস্থা</th>
              <th>কার্যক্রম</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#4E5D58]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#4E5D58]">
                  কোনো অনুদান রেকর্ড পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">
                    <div className="font-bold tabular-nums">{item.reference_code}</div>
                    <div className="text-xs text-[#4E5D58]">
                      {formatBnDate(item.created_at)}
                    </div>
                  </td>
                  <td>
                    <div className="font-bold">
                      {item.donor_name}{" "}
                      {item.is_anonymous && (
                        <span className="text-xs text-[#4E5D58]">(গোপন)</span>
                      )}
                    </div>
                    <div className="text-xs tabular-nums text-[#4E5D58]">
                      {item.donor_contact}
                    </div>
                    {item.note && (
                      <div className="mt-1 text-xs text-[#4E5D58]">
                        নোট: {item.note}
                      </div>
                    )}
                  </td>
                  <td>{item.fund_title_bn || "সাধারণ তহবিল"}</td>
                  <td>
                    <div className="font-bold">
                      {paymentMethodLabel(item.payment_method)}
                    </div>
                    <div className="text-xs font-mono text-[#17211E]">
                      {item.transaction_ref}
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums">
                    {formatBdt(item.amount, true)}
                  </td>
                  <td>
                    <Badge variant={badgeVariant(item.status)}>
                      {donationStatusLabel(item.status)}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex flex-wrap gap-1.5">
                      {item.status !== "verified" && (
                        <Button
                          size="sm"
                          variant="primary"
                          disabled={busyId === item.id}
                          onClick={() => handleStatusUpdate(item.id, "verified")}
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          যাচাই করুন
                        </Button>
                      )}
                      {item.status !== "rejected" && (
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busyId === item.id}
                          onClick={() => handleStatusUpdate(item.id, "rejected")}
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          বাতিল
                        </Button>
                      )}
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
