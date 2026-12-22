import type { MetadataRoute } from "next";

import { VERIFIED_ACTIVITIES } from "@/data/activities";
import { fetchActivities, fetchFunds } from "@/lib/api";
import { getSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const now = new Date();
  const seen = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const push = (
    path: string,
    priority: number,
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
    lastModified = now,
  ) => {
    const url = `${siteUrl}${path}`;
    if (seen.has(url)) return;
    seen.add(url);
    entries.push({ url, lastModified, changeFrequency, priority });
  };

  push("/", 1.0, "daily");
  push("/transparency", 0.9, "weekly");
  push("/donate", 0.9, "weekly");
  push("/activities", 0.8, "weekly");
  push("/about", 0.7, "monthly");
  push("/contact", 0.7, "monthly");

  for (const act of VERIFIED_ACTIVITIES) {
    push(`/activities/${act.slug}`, 0.75, "monthly", new Date(act.isoDate));
  }

  const [funds, activitiesRes] = await Promise.all([
    fetchFunds(),
    fetchActivities({ limit: 50, offset: 0 }),
  ]);

  for (const fund of funds) {
    push(
      `/funds/${fund.slug}`,
      0.7,
      "weekly",
      fund.updated_at ? new Date(fund.updated_at) : now,
    );
  }

  for (const act of activitiesRes.items) {
    push(
      `/activities/${act.slug}`,
      0.7,
      "monthly",
      act.updated_at ? new Date(act.updated_at) : now,
    );
  }

  return entries;
}
