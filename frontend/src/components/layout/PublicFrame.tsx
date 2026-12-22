import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { getAssetAvailability } from "@/lib/assets";

export async function PublicFrame({ children }: { children: ReactNode }) {
  const { hasLogo } = getAssetAvailability();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF9]">
      <Navbar hasLogoFile={hasLogo} />
      <main className="flex-1">{children}</main>
      <Footer hasLogoFile={hasLogo} />
    </div>
  );
}
