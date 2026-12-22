import { formatBdt } from "@/lib/format";
import type { FundBreakdownRow } from "@/types/api";

export function FundBreakdownTable({ rows }: { rows: FundBreakdownRow[] }) {
  if (rows.length === 0) return null;

  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-[#141917]">তহবিলভিত্তিক সারসংক্ষেপ</h2>
      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[520px]">
          <thead>
            <tr>
              <th>তহবিল</th>
              <th className="text-right">সংগৃহীত</th>
              <th className="text-right">ব্যয়িত</th>
              <th className="text-right">অবশিষ্ট</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const balance =
                Number(row.raised_amount) - Number(row.disbursed_amount);
              return (
                <tr key={row.slug}>
                  <td className="font-bold">{row.title_bn}</td>
                  <td className="whitespace-nowrap text-right tabular-nums">
                    {formatBdt(row.raised_amount, true)}
                  </td>
                  <td className="whitespace-nowrap text-right tabular-nums">
                    {formatBdt(row.disbursed_amount, true)}
                  </td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums text-[#0B6B46]">
                    {formatBdt(balance, true)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
