import { Calendar, MapPin, Users } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { formatBnDate, formatBnNumber, pickActivityImage } from "@/lib/format";
import type { ActivityRecord } from "@/types/api";

export function ActivityCard({ activity }: { activity: ActivityRecord }) {
  return (
    <Card className="flex flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/activities/${activity.slug}`}
        className="aspect-[16/10] w-full overflow-hidden bg-[#EDF5F2]"
      >
        <img
          src={pickActivityImage(
            `${activity.category_bn} ${activity.slug}`,
            activity.cover_image_url,
          )}
          alt={activity.title_bn}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex items-center justify-between gap-2">
          <Badge variant="emerald">{activity.category_bn}</Badge>
          <span className="inline-flex items-center gap-1 text-xs text-[#4E5D58]">
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            {formatBnDate(activity.activity_date)}
          </span>
        </div>

        <h3 className="text-lg font-bold leading-snug text-[#17211E]">
          <Link
            href={`/activities/${activity.slug}`}
            className="hover:text-[#0B5D44]"
          >
            {activity.title_bn}
          </Link>
        </h3>

        <p className="mt-2 flex-1 text-sm leading-relaxed text-[#4E5D58]">
          {activity.summary_bn}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#D1DBD7] pt-3 text-xs text-[#4E5D58]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            {activity.location_bn}
          </span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Users className="h-3.5 w-3.5 shrink-0 text-[#0B5D44]" aria-hidden="true" />
            {formatBnNumber(activity.beneficiary_count)} জন উপকারভোগী
          </span>
        </div>
      </div>
    </Card>
  );
}
