import { formatBdt, formatBnDate, paymentMethodLabel } from "@/lib/format";
import type { PublicDonationRecord } from "@/types/api";

export function DonationsTable({
  donations,
}: {
  donations: PublicDonationRecord[];
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold text-[#141917]">
        যাচাইকৃত অনুদান তালিকা (আয়)
      </h2>
      <div className="overflow-x-auto">
        <table className="ledger-table min-w-[600px]">
          <thead>
            <tr>
              <th>তারিখ</th>
              <th>তহবিল</th>
              <th>দাতার নাম</th>
              <th>মাধ্যম</th>
              <th className="text-right">পরিমাণ</th>
            </tr>
          </thead>
          <tbody>
            {donations.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[#4B5550]">
                  নির্বাচিত ফিল্টারে কোনো যাচাইকৃত অনুদান পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              donations.map((item) => (
                <tr key={item.id}>
                  <td className="whitespace-nowrap">
                    {formatBnDate(item.verified_at || item.created_at)}
                  </td>
                  <td>{item.fund_title_bn || "সাধারণ তহবিল"}</td>
                  <td>
                    {item.is_anonymous ? "নাম প্রকাশে অনিচ্ছুক" : item.donor_name}
                  </td>
                  <td className="whitespace-nowrap">
                    {paymentMethodLabel(item.payment_method)}
                  </td>
                  <td className="whitespace-nowrap text-right font-bold tabular-nums">
                    {formatBdt(item.amount, true)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
