import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import BottomNav from "@/components/demo/BottomNav";
import MoneyBanner from "@/components/money/MoneyBanner";
import MoneyAccounts from "@/components/money/MoneyAccounts";
import CreditsRow from "@/components/money/CreditsRow";
import TransactionRow from "@/components/tx/TransactionRow";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";

export const Route = createFileRoute("/money")({
  head: () => ({ meta: [{ title: "Pay – Money" }] }),
  component: MoneyPage,
});

function MoneyPage() {
  const navigate = useNavigate();
  const { transactions, contacts } = useDemo();
  const { layout } = useCustomize();

  const recent = [...transactions]
    .sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))
    .slice(0, 5);

  return (
    <div className="anim-fade min-h-[100dvh] bg-white pb-[120px]">
      <MoneyBanner />
      <MoneyAccounts />
      <CreditsRow />

      <section className="mt-7">
        <div className="flex items-center justify-between px-4">
          <h2 className="text-[#1F1F1F]" style={{ fontSize: layout.money.sectionTitle }}>
            Transaction history
          </h2>
          <button
            type="button"
            onClick={() => navigate({ to: "/transactions" })}
            className="press flex items-center text-[15px] font-medium text-[#0B57D0]"
          >
            See all <ChevronRight size={16} />
          </button>
        </div>

        <div className="mt-1">
          {recent.map((transaction) => (
            <TransactionRow
              key={transaction.id}
              transaction={transaction}
              contact={findContact(contacts, transaction.contactId)}
            />
          ))}
        </div>
      </section>

      <BottomNav />
    </div>
  );
}
