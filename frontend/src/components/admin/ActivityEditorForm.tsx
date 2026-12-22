"use client";

import { useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/FormFields";
import { slugifyTitle } from "@/lib/format";
import type { ActivityRecord, FundWithStats } from "@/types/api";

export interface ActivityPayload {
  fund_id: string | null;
  slug: string;
  title_bn: string;
  title_en: string;
  category_bn: string;
  summary_bn: string;
  body_bn: string;
  location_bn: string;
  activity_date: string;
  beneficiary_count: number;
  amount_spent: string;
  cover_image_url: string | null;
  og_image_url: string | null;
  gallery_urls: string[];
  is_published: boolean;
}

export function ActivityEditorForm({
  funds,
  initial,
  saving,
  onSave,
  onCancel,
}: {
  funds: FundWithStats[];
  initial: ActivityRecord | null;
  saving: boolean;
  onSave: (payload: ActivityPayload) => Promise<void>;
  onCancel: () => void;
}) {
  const [titleBn, setTitleBn] = useState(initial?.title_bn ?? "");
  const [titleEn, setTitleEn] = useState(initial?.title_en ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [fundId, setFundId] = useState(initial?.fund_id ?? "");
  const [categoryBn, setCategoryBn] = useState(initial?.category_bn ?? "");
  const [summaryBn, setSummaryBn] = useState(initial?.summary_bn ?? "");
  const [bodyBn, setBodyBn] = useState(initial?.body_bn ?? "");
  const [locationBn, setLocationBn] = useState(initial?.location_bn ?? "");
  const [activityDate, setActivityDate] = useState(
    initial?.activity_date ?? new Date().toISOString().slice(0, 10),
  );
  const [beneficiaryCount, setBeneficiaryCount] = useState(
    String(initial?.beneficiary_count ?? 0),
  );
  const [amountSpent, setAmountSpent] = useState(
    initial?.amount_spent ?? "0.00",
  );
  const [coverUrl, setCoverUrl] = useState(initial?.cover_image_url ?? "");
  const [ogUrl, setOgUrl] = useState(initial?.og_image_url ?? "");
  const [galleryText, setGalleryText] = useState(
    Array.isArray(initial?.gallery_urls) ? initial.gallery_urls.join("\n") : "",
  );
  const [isPublished, setIsPublished] = useState(initial?.is_published ?? true);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const galleryUrls = galleryText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);

    await onSave({
      fund_id: fundId || null,
      slug: slug.trim(),
      title_bn: titleBn.trim(),
      title_en: titleEn.trim(),
      category_bn: categoryBn.trim(),
      summary_bn: summaryBn.trim(),
      body_bn: bodyBn.trim(),
      location_bn: locationBn.trim(),
      activity_date: activityDate,
      beneficiary_count: Number(beneficiaryCount) || 0,
      amount_spent: Number(amountSpent || 0).toFixed(2),
      cover_image_url: coverUrl.trim() || null,
      og_image_url: ogUrl.trim() || null,
      gallery_urls: galleryUrls,
      is_published: isPublished,
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="mb-4 text-lg font-bold text-[#17211E]">
        {initial ? "কার্যক্রম সম্পাদনা" : "নতুন কার্যক্রম যুক্ত করুন"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="act-title-bn" required>
              শিরোনাম (বাংলা)
            </FieldLabel>
            <Input
              id="act-title-bn"
              value={titleBn}
              onChange={(e) => setTitleBn(e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-title-en" required>
              শিরোনাম (ইংরেজি)
            </FieldLabel>
            <Input
              id="act-title-en"
              value={titleEn}
              onChange={(e) => {
                setTitleEn(e.target.value);
                if (!initial) setSlug(slugifyTitle(e.target.value));
              }}
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="act-slug" required>
              Slug (URL)
            </FieldLabel>
            <Input
              id="act-slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="winter-relief-2026"
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-category" required>
              বিভাগ
            </FieldLabel>
            <Input
              id="act-category"
              value={categoryBn}
              onChange={(e) => setCategoryBn(e.target.value)}
              placeholder="শীতবস্ত্র / জরুরি ত্রাণ"
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-fund">সংশ্লিষ্ট তহবিল</FieldLabel>
            <Select
              id="act-fund"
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

        <div>
          <FieldLabel htmlFor="act-summary" required>
            সংক্ষিপ্ত সারসংক্ষেপ
          </FieldLabel>
          <Textarea
            id="act-summary"
            value={summaryBn}
            onChange={(e) => setSummaryBn(e.target.value)}
            className="min-h-[76px]"
            required
          />
        </div>

        <div>
          <FieldLabel htmlFor="act-body" required>
            বিস্তারিত প্রতিবেদন
          </FieldLabel>
          <Textarea
            id="act-body"
            value={bodyBn}
            onChange={(e) => setBodyBn(e.target.value)}
            className="min-h-[160px]"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <FieldLabel htmlFor="act-location" required>
              এলাকা / অবস্থান
            </FieldLabel>
            <Input
              id="act-location"
              value={locationBn}
              onChange={(e) => setLocationBn(e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-date" required>
              তারিখ
            </FieldLabel>
            <Input
              id="act-date"
              type="date"
              value={activityDate}
              onChange={(e) => setActivityDate(e.target.value)}
              required
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-benef">উপকারভোগী</FieldLabel>
            <Input
              id="act-benef"
              type="number"
              min="0"
              value={beneficiaryCount}
              onChange={(e) => setBeneficiaryCount(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="act-spent">ব্যয়কৃত অর্থ (৳)</FieldLabel>
            <Input
              id="act-spent"
              type="number"
              min="0"
              step="0.01"
              value={amountSpent}
              onChange={(e) => setAmountSpent(e.target.value)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-cover">কভার ছবির URL</FieldLabel>
            <Input
              id="act-cover"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="/images/hero-1.jpg"
            />
          </div>
          <div>
            <FieldLabel htmlFor="act-og">OG ছবির URL (1200x630 JPG)</FieldLabel>
            <Input
              id="act-og"
              value={ogUrl}
              onChange={(e) => setOgUrl(e.target.value)}
              placeholder="/images/og-default.jpg"
            />
          </div>
        </div>

        <div>
          <FieldLabel htmlFor="act-gallery">
            গ্যালারি ছবির URL সমূহ (প্রতি লাইনে একটি)
          </FieldLabel>
          <Textarea
            id="act-gallery"
            value={galleryText}
            onChange={(e) => setGalleryText(e.target.value)}
            className="min-h-[76px]"
          />
        </div>

        <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-bold text-[#17211E]">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={(e) => setIsPublished(e.target.checked)}
            className="h-4 w-4 accent-[#0B5D44]"
          />
          পাবলিক ওয়েবসাইটে প্রকাশ করুন
        </label>

        <div className="flex flex-wrap gap-3">
          <Button type="submit" disabled={saving}>
            {saving ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
          </Button>
          <Button variant="outline" onClick={onCancel}>
            বাতিল
          </Button>
        </div>
      </form>
    </Card>
  );
}
