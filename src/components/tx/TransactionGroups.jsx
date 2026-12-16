import TransactionRow from "./TransactionRow";
import { groupByMonth, signedInr } from "@/lib/demo/format";
import { findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";

export default function TransactionGroups({ transactions, contacts }) {
  const { layout } = useCustomize();
  const gap = layout.txList.gap;
  const groups = groupByMonth(transactions);

  if (!groups.length) {
    return (
      <div className="px-6 py-12 text-center text-[15px] text-[#5F6368]">No transactions found</div>
    );
  }

  return (
    <div>
      {groups.map((group) => (
        <section key={group.key}>
          <div
            className="flex items-center justify-between bg-[#F1F4FB] py-3"
            style={{ paddingLeft: gap, paddingRight: gap }}
          >
            <div>
              <div className="text-[13px] leading-tight text-[#5F6368]">{group.year}</div>
              <div className="text-[28px] leading-tight text-[#1F1F1F]">{group.month}</div>
            </div>
            <div
              className={`text-[18px] font-medium ${
                group.net >= 0 ? "text-[#137333]" : "text-[#1F1F1F]"
              }`}
            >
              {signedInr(group.net)}
            </div>
          </div>
          {group.items.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              contact={findContact(contacts, transaction.contactId)}
            />
          ))}
        </section>
      ))}
    </div>
  );
}
