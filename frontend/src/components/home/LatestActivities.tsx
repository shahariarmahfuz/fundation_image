import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ActivityCard } from "@/components/activities/ActivityCard";
import { Card } from "@/components/ui/Card";
import type { ActivityRecord } from "@/types/api";

export function LatestActivities({
  activities,
}: {
  activities: ActivityRecord[];
}) {
  return (
    <section className="border-y border-[#D5DBD7] bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-bold text-[#0B6B46]">মাঠপর্যায়ের প্রতিবেদন</p>
            <h2 className="mt-1 text-2xl font-bold text-[#141917] sm:text-3xl">
              সাম্প্রতিক সম্পন্ন কার্যক্রম
            </h2>
          </div>
          <Link
            href="/activities"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0B6B46] hover:text-[#085437] hover:underline"
          >
            সকল কার্যক্রম দেখুন
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {activities.length === 0 ? (
          <Card className="p-8 text-center text-[#4B5550]">
            এখনও কোনো প্রকাশিত কার্যক্রম পাওয়া যায়নি।
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
