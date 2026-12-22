import type { MetadataRoute } from "next";

import { fetchActivities, fetchFunds } from "@/lib/api";
import { getSiteUrl } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const staticPaths = [
    { path: "/", priority: 1.0 },
    { path: "/donate", priority: 0.9 },
    { path: "/transparency", priority: 0.9 },
    { path: "/activities", priority: 0.8 },
    { path: "/about", priority: 0.7 },
    { path: "/contact", priority: 0.7 },
  ];

  const [funds, activitiesRes] = await Promise.all([
    fetchFunds(),
    fetchActivities({ limit: 50, offset: 0 }),
  ]);

  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticPaths.map((s) => ({
    url: `${siteUrl}${s.path}`,
    lastModified: now,
    changeFrequency: s.path === "/" ? "daily" : "weekly",
    priority: s.priority,
  }));

  for (const fund of funds) {
    entries.push({
      url: `${siteUrl}/funds/${fund.slug}`,
      lastModified: fund.updated_at ? new Date(fund.updated_at) : now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  for (const act of activitiesRes.items) {
    entries.push({
      url: `${siteUrl}/activities/${act.slug}`,
      lastModified: act.updated_at ? new Date(act.updated_at) : now,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return entries;
}
