"use client";

import { useEffect, useState } from "react";

import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FieldLabel, Input, Textarea } from "@/components/ui/FormFields";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { ApiError, clientRequest } from "@/lib/api";
import type { HeroSlideSetting, SiteSettingsMap } from "@/types/api";

export function AdminSettingsClient() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [nameBn, setNameBn] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [taglineBn, setTaglineBn] = useState("");
  const [helpline, setHelpline] = useState("");
  const [email, setEmail] = useState("");
  const [addressBn, setAddressBn] = useState("");
  const [regLabel, setRegLabel] = useState("");
  const [regNo, setRegNo] = useState("");
  const [facebook, setFacebook] = useState("");
  const [youtube, setYoutube] = useState("");
  const [bkashNum, setBkashNum] = useState("");
  const [nagadNum, setNagadNum] = useState("");
  const [rocketNum, setRocketNum] = useState("");
  const [bankName, setBankName] = useState("");
  const [bankAccName, setBankAccName] = useState("");
  const [bankAccNum, setBankAccNum] = useState("");
  const [bankBranch, setBankBranch] = useState("");
  const [bankRouting, setBankRouting] = useState("");
  const [bankSwift, setBankSwift] = useState("");
  const [heroJson, setHeroJson] = useState("[]");

  useEffect(() => {
    clientRequest<SiteSettingsMap>("/api/admin/settings")
      .then((s) => {
        setNameBn(s.brand?.name_bn ?? "ভ্রাতৃত্ব ফাউন্ডেশন");
        setNameEn(s.brand?.name_en ?? "Bhratritya Foundation");
        setTaglineBn(s.brand?.tagline_bn ?? "");
        setHelpline(s.contact?.helpline ?? "");
        setEmail(s.contact?.email ?? "");
        setAddressBn(s.contact?.address_bn ?? "");
        setRegLabel(s.registration?.label_bn ?? "");
        setRegNo(s.registration?.reg_no ?? "");
        setFacebook(s.social_links?.facebook ?? "");
        setYoutube(s.social_links?.youtube ?? "");
        setBkashNum(s.payment_accounts?.bkash?.number ?? "");
        setNagadNum(s.payment_accounts?.nagad?.number ?? "");
        setRocketNum(s.payment_accounts?.rocket?.number ?? "");
        setBankName(s.payment_accounts?.bank?.bank_name ?? "");
        setBankAccName(s.payment_accounts?.bank?.account_name ?? "");
        setBankAccNum(s.payment_accounts?.bank?.account_number ?? "");
        setBankBranch(s.payment_accounts?.bank?.branch ?? "");
        setBankRouting(s.payment_accounts?.bank?.routing_number ?? "");
        setBankSwift(s.payment_accounts?.bank?.swift_code ?? "");
        setHeroJson(JSON.stringify(s.hero_slides ?? [], null, 2));
        setLoading(false);
      })
      .catch((err) => {
        setFeedback({
          type: "error",
          message: err instanceof ApiError ? err.message : "সেটিংস লোড হয়নি।",
        });
        setLoading(false);
      });
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);

    let heroSlides: HeroSlideSetting[] = [];
    try {
      const parsed = JSON.parse(heroJson);
      if (!Array.isArray(parsed)) throw new Error("not array");
      heroSlides = parsed;
    } catch {
      setFeedback({
        type: "error",
        message: "Hero slides অবশ্যই সঠিক JSON অ্যারে হতে হবে।",
      });
      return;
    }

    setSaving(true);
    try {
      await clientRequest("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          brand: { name_bn: nameBn, name_en: nameEn, tagline_bn: taglineBn },
          contact: { helpline, email, address_bn: addressBn },
          registration: { status: "active", label_bn: regLabel, reg_no: regNo },
          social_links: { facebook, youtube, linkedin: "" },
          hero_slides: heroSlides,
          payment_accounts: {
            bkash: {
              label: "bKash",
              account_type: "Personal / Send Money",
              number: bkashNum,
            },
            nagad: {
              label: "Nagad",
              account_type: "Personal / Send Money",
              number: nagadNum,
            },
            rocket: {
              label: "Rocket",
              account_type: "Personal",
              number: rocketNum,
            },
            bank: {
              label: "Bank Transfer",
              bank_name: bankName,
              account_name: bankAccName,
              account_number: bankAccNum,
              branch: bankBranch,
              routing_number: bankRouting,
              swift_code: bankSwift,
            },
          },
        }),
      });
      setFeedback({
        type: "success",
        message: "সাইট ও পেমেন্ট সেটিংস সফলভাবে সংরক্ষণ করা হয়েছে।",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: err instanceof ApiError ? err.message : "সংরক্ষণ ব্যর্থ হয়েছে।",
      });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-[#4E5D58]">লোড হচ্ছে...</p>;

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-[#17211E]">সাইট ও পেমেন্ট সেটিংস</h1>
        <p className="text-sm text-[#4E5D58]">
          ব্র্যান্ড, যোগাযোগ, নিবন্ধন, সোশ্যাল লিংক, হিরো স্লাইড ও পেমেন্ট অ্যাকাউন্ট
          হালনাগাদ করুন।
        </p>
      </header>

      {feedback && <InlineAlert type={feedback.type} message={feedback.message} />}

      <Card className="space-y-4 p-5">
        <h2 className="text-base font-bold text-[#0B5D44]">পরিচিতি ও যোগাযোগ</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="set-name-bn">নাম (বাংলা)</FieldLabel>
            <Input id="set-name-bn" value={nameBn} onChange={(e) => setNameBn(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-name-en">নাম (ইংরেজি)</FieldLabel>
            <Input id="set-name-en" value={nameEn} onChange={(e) => setNameEn(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-tagline">ট্যাগলাইন</FieldLabel>
            <Input id="set-tagline" value={taglineBn} onChange={(e) => setTaglineBn(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="set-phone">হেল্পলাইন</FieldLabel>
            <Input id="set-phone" value={helpline} onChange={(e) => setHelpline(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-email">ইমেইল</FieldLabel>
            <Input id="set-email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor="set-addr">ঠিকানা</FieldLabel>
          <Input id="set-addr" value={addressBn} onChange={(e) => setAddressBn(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="set-reg-label">নিবন্ধন বিবরণ</FieldLabel>
            <Input id="set-reg-label" value={regLabel} onChange={(e) => setRegLabel(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-reg-no">নিবন্ধন নম্বর</FieldLabel>
            <Input id="set-reg-no" value={regNo} onChange={(e) => setRegNo(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="set-fb">Facebook URL</FieldLabel>
            <Input id="set-fb" value={facebook} onChange={(e) => setFacebook(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-yt">YouTube URL</FieldLabel>
            <Input id="set-yt" value={youtube} onChange={(e) => setYoutube(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="text-base font-bold text-[#0B5D44]">পেমেন্ট অ্যাকাউন্টসমূহ</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="set-bkash">bKash নম্বর</FieldLabel>
            <Input id="set-bkash" value={bkashNum} onChange={(e) => setBkashNum(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-nagad">Nagad নম্বর</FieldLabel>
            <Input id="set-nagad" value={nagadNum} onChange={(e) => setNagadNum(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-rocket">Rocket নম্বর</FieldLabel>
            <Input id="set-rocket" value={rocketNum} onChange={(e) => setRocketNum(e.target.value)} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="set-bname">ব্যাংকের নাম</FieldLabel>
            <Input id="set-bname" value={bankName} onChange={(e) => setBankName(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-baname">অ্যাকাউন্ট নাম</FieldLabel>
            <Input id="set-baname" value={bankAccName} onChange={(e) => setBankAccName(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-banum">অ্যাকাউন্ট নম্বর</FieldLabel>
            <Input id="set-banum" value={bankAccNum} onChange={(e) => setBankAccNum(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-branch">শাখা</FieldLabel>
            <Input id="set-branch" value={bankBranch} onChange={(e) => setBankBranch(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-routing">Routing নম্বর</FieldLabel>
            <Input id="set-routing" value={bankRouting} onChange={(e) => setBankRouting(e.target.value)} />
          </div>
          <div>
            <FieldLabel htmlFor="set-swift">SWIFT কোড</FieldLabel>
            <Input id="set-swift" value={bankSwift} onChange={(e) => setBankSwift(e.target.value)} />
          </div>
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="text-base font-bold text-[#0B5D44]">হিরো স্লাইড (JSON)</h2>
        <Textarea
          id="set-hero-json"
          value={heroJson}
          onChange={(e) => setHeroJson(e.target.value)}
          className="min-h-[160px] font-mono text-xs"
        />
      </Card>

      <Button type="submit" size="lg" disabled={saving}>
        {saving ? "সংরক্ষণ হচ্ছে..." : "সেটিংস সংরক্ষণ করুন"}
      </Button>
    </form>
  );
}
