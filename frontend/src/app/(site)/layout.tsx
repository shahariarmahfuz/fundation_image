import type { ReactNode } from "react";

import { PublicFrame } from "@/components/layout/PublicFrame";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return <PublicFrame>{children}</PublicFrame>;
}
