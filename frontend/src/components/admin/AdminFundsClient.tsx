"use client";

import { Plus, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import { formatBdt, fundStatusLabel, slugifyTitle } from "@/lib/format";
import type { FundStatus, FundWithStats } from "@/types/api";

export function AdminFundsClient() {
  const [funds, setFunds] = useState<FundWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<FundWithStats | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [slug, setSlug] = useState("");
  const [titleBn, setTitleBn] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [summaryBn, setSummaryBn] = useState("");
  const [descriptionBn, setDescriptionBn] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [presetsCsv, setPresetsCsv] = useState("500, 1000, 2500, 5000");
  const [sortOrder, setSortOrder] = useState("0");
  const [status, setStatus] = useState<FundStatus>("active");

  const loadFunds = useCallback(async () => {
    try {
      const rows = await clientRequest<FundWithStats[]>("/api/admin/funds");
      setFunds(rows);
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "তহবিল লোড করা যায়নি।",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    clientRequest<FundWithStats[]>("/api/admin/funds")
      .then((rows) => {
        if (active) setFunds(rows);
      })
      .catch((err) => {
        if (!active) return;
        setFeedback({
          type: "error",
          message: err instanceof ApiError ? err.message : "তহবিল লোড করা যায়নি।",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function openForm(fund: FundWithStats | null) {
    setEditing(fund);
    setSlug(fund?.slug ?? "");
    setTitleBn(fund?.title_bn ?? "");
    setTitleEn(fund?.title_en ?? "");
    setSummaryBn(fund?.summary_bn ?? "");
    setDescriptionBn(fund?.description_bn ?? "");
    setTargetAmount(fund?.target_amount ?? "");
    setPresetsCsv(
      Array.isArray(fund?.preset_amounts_json)
        ? fund.preset_amounts_json.join(", ")
        : "500, 1000, 2500, 5000",
    );
    setSortOrder(String(fund?.sort_order ?? 0));
    setStatus(fund?.status ?? "active");
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    const presetAmounts = presetsCsv
      .split(",")
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);

    const payload = {
      slug: slug.trim(),
      title_bn: titleBn.trim(),
      title_en: titleEn.trim(),
      summary_bn: summaryBn.trim(),
      description_bn: descriptionBn.trim(),
      preset_amounts_json: presetAmounts.length > 0 ? presetAmounts : [500, 1000, 2500, 5000],
      target_amount: targetAmount.trim() ? Number(targetAmount).toFixed(2) : null,
      sort_order: Number(sortOrder) || 0,
      status,
    };

    try {
      if (editing) {
        await clientRequest(`/api/admin/funds/${editing.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "তহবিলটি হালনাগাদ হয়েছে।" });
      } else {
        await clientRequest("/api/admin/funds", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        setFeedback({ type: "success", message: "নতুন তহবিল তৈরি হয়েছে।" });
      }
      setShowForm(false);
      await loadFunds();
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
    if (!window.confirm("এই তহবিলটি মুছে ফেলতে চান?")) return;
    try {
      await clientRequest(`/api/admin/funds/${id}`, { method: "DELETE" });
      setFeedback({ type: "success", message: "তহবিলটি মুছে ফেলা হয়েছে।" });
      await loadFunds();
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
          <h1 className="text-2xl font-bold text-[#141917]">তহবিল ব্যবস্থাপনা</h1>
          <p className="text-sm text-[#4B5550]">
            অনুদানের খাত, লক্ষ্যমাত্রা ও নির্ধারিত টাকার অপশন পরিচালনা করুন।
          </p>
        </div>
        <Button onClick={() => openForm(null)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          নতুন তহবিল
        </Button>
      </div>

      {feedback && <InlineAlert type={feedback.type} message={feedback.message} />}

      {showForm && (
        <Card className="p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-bold text-[#141917]">
            {editing ? "তহবিল সম্পাদনা" : "নতুন তহবিল তৈরি"}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <FieldLabel htmlFor="fund-bn" required>
                  নাম (বাংলা)
                </FieldLabel>
                <Input
                  id="fund-bn"
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="fund-en" required>
                  নাম (ইংরেজি)
                </FieldLabel>
                <Input
                  id="fund-en"
                  value={titleEn}
                  onChange={(e) => {
                    setTitleEn(e.target.value);
                    if (!editing) setSlug(slugifyTitle(e.target.value));
                  }}
                  required
                />
              </div>
              <div>
                <FieldLabel htmlFor="fund-slug" required>
                  Slug
                </FieldLabel>
                <Input
                  id="fund-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  required
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="fund-sum" required>
                সংক্ষিপ্ত বিবরণ
              </FieldLabel>
              <Input
                id="fund-sum"
                value={summaryBn}
                onChange={(e) => setSummaryBn(e.target.value)}
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="fund-desc" required>
                বিস্তারিত বিবরণ
              </FieldLabel>
              <Textarea
                id="fund-desc"
                value={descriptionBn}
                onChange={(e) => setDescriptionBn(e.target.value)}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-4">
              <div>
                <FieldLabel htmlFor="fund-target">লক্ষ্যমাত্রা (৳)</FieldLabel>
                <Input
                  id="fund-target"
                  type="number"
                  min="0"
                  step="0.01"
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="fund-presets">Preset টাকার তালিকা</FieldLabel>
                <Input
                  id="fund-presets"
                  value={presetsCsv}
                  onChange={(e) => setPresetsCsv(e.target.value)}
                  placeholder="500, 1000, 2500, 5000"
                />
              </div>
              <div>
                <FieldLabel htmlFor="fund-sort">ক্রম (Sort Order)</FieldLabel>
                <Input
                  id="fund-sort"
                  type="number"
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
              <div>
                <FieldLabel htmlFor="fund-status">অবস্থা</FieldLabel>
                <Select
                  id="fund-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as FundStatus)}
                >
                  <option value="active">চলমান (active)</option>
                  <option value="completed">সম্পন্ন (completed)</option>
                  <option value="paused">স্থগিত (paused)</option>
                </Select>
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
        <table className="ledger-table min-w-[720px]">
          <thead>
            <tr>
              <th>তহবিল</th>
              <th className="text-right">সংগৃহীত</th>
              <th className="text-right">লক্ষ্যমাত্রা</th>
              <th>অবস্থা</th>
              <th>ক্রম</th>
              <th>কার্যক্রম</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[#4B5550]">
                  লোড হচ্ছে...
                </td>
              </tr>
            ) : (
              funds.map((f) => (
                <tr key={f.id}>
                  <td>
                    <div className="font-bold">{f.title_bn}</div>
                    <div className="text-xs text-[#4B5550]">/{f.slug}</div>
                  </td>
                  <td className="text-right tabular-nums">
                    {formatBdt(f.raised_amount)}
                  </td>
                  <td className="text-right tabular-nums">
                    {f.target_amount ? formatBdt(f.target_amount) : "উন্মুক্ত"}
                  </td>
                  <td>
                    <Badge variant={f.status === "active" ? "emerald" : "neutral"}>
                      {fundStatusLabel(f.status)}
                    </Badge>
                  </td>
                  <td className="tabular-nums">{f.sort_order}</td>
                  <td>
                    <div className="flex gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => openForm(f)}>
                        সম্পাদনা
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => handleDelete(f.id)}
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
