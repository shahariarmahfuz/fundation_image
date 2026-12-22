import type { ReactNode } from "react";

import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { TopBar } from "@/components/layout/TopBar";
import { getAssetAvailability } from "@/lib/assets";
import { fetchOverview } from "@/lib/api";

export async function PublicFrame({ children }: { children: ReactNode }) {
  const { data } = await fetchOverview();
  const { hasLogo } = getAssetAvailability();

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar settings={data.site_settings} />
      <Navbar settings={data.site_settings} hasLogoFile={hasLogo} />
      <main className="flex-1">{children}</main>
      <Footer settings={data.site_settings} hasLogoFile={hasLogo} />
    </div>
  );
}
