"use client";

import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import {
  ActivityEditorForm,
  type ActivityPayload,
} from "@/components/admin/ActivityEditorForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import { formatBdt, formatBnDate, formatBnNumber } from "@/lib/format";
import type { ActivityRecord, FundWithStats } from "@/types/api";

export function AdminActivitiesClient() {
  const [items, setItems] = useState<ActivityRecord[]>([]);
  const [funds, setFunds] = useState<FundWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<ActivityRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const loadData = useCallback(async () => {
    try {
      const [acts, fds] = await Promise.all([
        clientRequest<ActivityRecord[]>("/api/admin/activities"),
        clientRequest<FundWithStats[]>("/api/admin/funds"),
      ]);
      setItems(acts);
      setFunds(fds);
    } catch (err) {
      setFeedback({
        type: "error",
        message:
          err instanceof ApiError ? err.message : "তথ্য লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([
      clientRequest<ActivityRecord[]>("/api/admin/activities"),
      clientRequest<FundWithStats[]>("/api/admin/funds"),
    ])
      .then(([acts, fds]) => {
        if (!active) return;
        setItems(acts);
        setFunds(fds);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message:
            err instanceof ApiError ? err.message : "তথ্য লোড করা যায়নি।",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(payload: ActivityPayload) {
    setSaving(true);
    setFeedback(null);
    try {
      if (editing) {
        await clientRequest(`/api/admin/activities/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "কার্যক্রমটি হালনাগাদ হয়েছে।" });
      } else {
        await clientRequest("/api/admin/activities", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "নতুন কার্যক্রম তৈরি হয়েছে।" });
      }
      setShowForm(false);
      setEditing(null);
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
    if (!window.confirm("আপনি কি এই কার্যক্রমটি মুছে ফেলতে চান?")) return;
    setFeedback(null);
    try {
      await clientRequest(`/api/admin/activities/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "কার্যক্রমটি মুছে ফেলা হয়েছে।" });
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
          <h1 className="text-2xl font-bold text-[#141917]">কার্যক্রম পরিচালনা</h1>
          <p className="text-sm text-[#4B5550]">
            সম্পন্ন মানবিক কাজের প্রতিবেদন তৈরি, সম্পাদনা ও প্রকাশ করুন।
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          নতুন কার্যক্রম
        </Button>
      </div>

      {feedback && <InlineAlert type={feedback.type} message={feedback.message} />}

      {showForm && (
        <ActivityEditorForm
          funds={funds}
          initial={editing}
          saving={saving}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}

      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[780px]">
          <thead>
            <tr>
              <th>শিরোনাম</th>
              <th>বিভাগ</th>
              <th>তারিখ</th>
              <th>উপকারভোগী</th>
              <th className="text-right">ব্যয়</th>
              <th>অবস্থা</th>
              <th>কার্যক্রম</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#4B5550]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : items.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-[#4B5550]">
                  কোনো কার্যক্রম পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              items.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div className="font-bold">{item.title_bn}</div>
                    <div className="text-xs text-[#4B5550]">/{item.slug}</div>
                  </td>
                  <td>{item.category_bn}</td>
                  <td className="whitespace-nowrap">
                    {formatBnDate(item.activity_date)}
                  </td>
                  <td className="tabular-nums">
                    {formatBnNumber(item.beneficiary_count)}
                  </td>
                  <td className="whitespace-nowrap text-right tabular-nums">
                    {formatBdt(item.amount_spent)}
                  </td>
                  <td>
                    <Badge variant={item.is_published ? "emerald" : "neutral"}>
                      {item.is_published ? "প্রকাশিত" : "খসড়া"}
                    </Badge>
                  </td>
                  <td>
                    <div className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setEditing(item);
                          setShowForm(true);
                        }}
                      >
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
