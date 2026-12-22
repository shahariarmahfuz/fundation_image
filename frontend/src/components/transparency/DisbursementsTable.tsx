import { formatBdt, formatBnDate, safeUrl } from "@/lib/format";
import type { DisbursementRecord } from "@/types/api";

export function DisbursementsTable({
  disbursements,
}: {
  disbursements: DisbursementRecord[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-[#17211E]">
        সহায়তা ও ব্যয়ের হিসাব (ব্যয়)
      </h2>
      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[680px]">
          <thead>
            <tr>
              <th>তারিখ</th>
              <th>তহবিল ও বিভাগ</th>
              <th>শিরোনাম</th>
              <th>উপকারভোগী</th>
              <th className="text-right">পরিমাণ</th>
              <th className="no-print">রসিদ</th>
            </tr>
          </thead>
          <tbody>
            {disbursements.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#4E5D58]">
                  নির্বাচিত ফিল্টারে কোনো ব্যয়ের এন্ট্রি পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              disbursements.map((item) => {
                const receiptHref = safeUrl(item.receipt_url);
                return (
                  <tr key={item.id}>
                    <td className="whitespace-nowrap">
                      {formatBnDate(item.disbursed_date)}
                    </td>
                    <td>
                      <div className="font-bold">
                        {item.fund_title_bn || "সাধারণ তহবিল"}
                      </div>
                      <div className="text-xs text-[#4E5D58]">
                        {item.category_bn}
                      </div>
                    </td>
                    <td>{item.title_bn}</td>
                    <td>{item.recipient_summary_bn}</td>
                    <td className="whitespace-nowrap text-right font-bold tabular-nums">
                      {formatBdt(item.amount, true)}
                    </td>
                    <td className="no-print whitespace-nowrap">
                      {receiptHref ? (
                        <a
                          href={receiptHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-bold text-[#0B5D44] underline underline-offset-2"
                        >
                          দেখুন
                        </a>
                      ) : (
                        <span className="text-[#4E5D58]">—</span>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
