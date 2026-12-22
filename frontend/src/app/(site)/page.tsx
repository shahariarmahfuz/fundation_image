import type { Metadata } from "next";

import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { ActivitiesExplorer } from "@/sections/ActivitiesExplorer";
import { CategoryBreakdown } from "@/sections/CategoryBreakdown";
import { EditorialSplitHero } from "@/sections/EditorialSplitHero";
import { QardEHasanaFlow } from "@/sections/QardEHasanaFlow";
import { TransparencyPreview } from "@/sections/TransparencyPreview";

export const metadata: Metadata = buildMetadata({
  title: `${SITE_CONFIG.nameBn} — ${SITE_CONFIG.taglineBn}`,
  description: SITE_CONFIG.descriptionBn,
  path: "/",
});

export default function HomePage() {
  return (
    <>
      <EditorialSplitHero />
      <CategoryBreakdown />
      <ActivitiesExplorer limit={9} />
      <QardEHasanaFlow />
      <TransparencyPreview />
    </>
  );
}
