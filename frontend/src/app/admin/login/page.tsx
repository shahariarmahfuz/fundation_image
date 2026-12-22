import Link from "next/link";

import { LoginForm } from "@/components/admin/LoginForm";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { Card } from "@/components/ui/Card";
import { getAssetAvailability } from "@/lib/assets";

export default function AdminLoginPage() {
  const { hasLogo } = getAssetAvailability();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAF9] px-4 py-12">
      <Card className="w-full max-w-md space-y-6 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <BrandLogo hasLogoFile={hasLogo} />
          <div>
            <h1 className="text-2xl font-bold text-[#0B5D44]">
              অ্যাডমিন লগইন
            </h1>
            <p className="mt-1 text-sm text-[#4E5D58]">
              ভ্রাতৃত্ব ফাউন্ডেশন পরিচালনা প্যানেল
            </p>
          </div>
        </div>

        <LoginForm />

        <div className="border-t border-[#D1DBD7] pt-4 text-center">
          <Link href="/" className="text-sm font-bold text-[#0B5D44] hover:underline">
            ← মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
      </Card>
    </div>
  );
}
