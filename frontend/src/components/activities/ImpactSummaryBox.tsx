import { Calendar, Coins, MapPin, Users } from "lucide-react";

import { formatBdt, formatBnDate, formatBnNumber } from "@/lib/format";

export function ImpactSummaryBox({
  location,
  date,
  beneficiaryCount,
  amountSpent,
}: {
  location: string;
  date: string;
  beneficiaryCount: number;
  amountSpent: string;
}) {
  const rows = [
    { icon: MapPin, label: "এলাকা", value: location },
    { icon: Calendar, label: "তারিখ", value: formatBnDate(date) },
    {
      icon: Users,
      label: "উপকারভোগী",
      value: `${formatBnNumber(beneficiaryCount)} জন / পরিবার`,
    },
    { icon: Coins, label: "মোট ব্যয়", value: formatBdt(amountSpent) },
  ];

  return (
    <aside
      aria-label="কার্যক্রমের সারসংক্ষেপ"
      className="grid grid-cols-1 gap-3 rounded-lg border border-[#1F2937] bg-[#EDF5F2] p-4 sm:grid-cols-2 sm:p-5"
    >
      {rows.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-start gap-2.5">
          <Icon className="mt-1 h-4 w-4 shrink-0 text-[#0B5D44]" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-[#4E5D58]">{label}</p>
            <p className="text-sm font-bold tabular-nums text-[#17211E] sm:text-base">
              {value}
            </p>
          </div>
        </div>
      ))}
    </aside>
  );
}
