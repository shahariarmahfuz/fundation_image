import type { ReactNode } from "react";

import { AdminShell } from "@/components/admin/AdminShell";
import { getAssetAvailability } from "@/lib/assets";

export default function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { hasLogo } = getAssetAvailability();
  return <AdminShell hasLogoFile={hasLogo}>{children}</AdminShell>;
}
