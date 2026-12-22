import { formatBdt, formatBnNumber } from "@/lib/format";

interface ImpactCountersProps {
  totalRaised: string;
  totalDisbursed: string;
  totalBeneficiaries: number;
  totalActivities: number;
}

export function ImpactCounters({
  totalRaised,
  totalDisbursed,
  totalBeneficiaries,
  totalActivities,
}: ImpactCountersProps) {
  const items = [
    { label: "মোট সংগৃহীত অনুদান", value: formatBdt(totalRaised) },
    { label: "মোট ব্যয়িত সহায়তা", value: formatBdt(totalDisbursed) },
    { label: "উপকারভোগী মানুষ", value: `${formatBnNumber(totalBeneficiaries)}+` },
    { label: "সম্পন্ন কার্যক্রম", value: formatBnNumber(totalActivities) },
  ];

  return (
    <section
      aria-label="প্রভাব ও পরিসংখ্যান"
      className="bg-[#0B6B46] py-12 text-white sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 gap-6 lg:grid-cols-4">
          {items.map((item) => (
            <div
              key={item.label}
              className="rounded-lg border border-white/20 bg-[#063724]/35 px-4 py-5 text-center"
            >
              <p className="text-2xl font-bold tabular-nums sm:text-3xl">
                {item.value}
              </p>
              <p className="mt-1.5 text-sm text-white/90">{item.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
