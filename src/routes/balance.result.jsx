import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ChevronRight, MoreVertical } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import TransactionRow from "@/components/tx/TransactionRow";
import { useDemo, findContact } from "@/lib/demo/store";
import {
  findMoneyAccount,
  formatIndianBalance,
  useMoneyConfig,
} from "@/lib/demo/moneyConfig";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/balance/result")({
  validateSearch: (search) => ({
    account: typeof search?.account === "string" ? search.account : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay – Bank balance" }] }),
  component: BalanceResultPage,
});

function BankLogoBox({ account }) {
  const isSbi = /state bank|sbi/i.test(account.bankName || "");
  return (
    <div className="grid h-[42px] w-[66px] shrink-0 place-items-center overflow-hidden rounded-[8px] border border-[#DADCE0] bg-white px-2">
      {account.logoUrl ? (
        <img
          src={account.logoUrl}
          alt={account.bankName}
          className="h-7 w-full object-contain"
        />
      ) : isSbi ? (
        <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
          <circle cx="18" cy="18" r="14" fill="#1B85C7" />
          <circle cx="18" cy="18" r="3.4" fill="#FFFFFF" />
          <rect x="16.9" y="18" width="2.2" height="14" fill="#FFFFFF" />
        </svg>
      ) : (
        <span
          className="grid h-7 w-7 place-items-center rounded-full text-[13px] font-semibold text-white"
          style={{ backgroundColor: account.color || "#1B85C7" }}
        >
          {(account.bankName || "B").trim().charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

function BalanceResultPage() {
  const navigate = useNavigate();
  const { transactions, contacts } = useDemo();
  const { config } = useMoneyConfig();
  const { account: accountKey } = Route.useSearch();
  const account = findMoneyAccount(accountKey, config.accounts);

  const recent = [...transactions]
    .sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))
    .slice(0, 8);

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-10">
      {/* Top Bar */}
      <div className="flex h-14 items-center justify-between px-2">
        <BackButton fallback="/money" />
        <button
          type="button"
          aria-label="More options"
          onClick={() => demoToast()}
          className="press grid h-11 w-11 place-items-center rounded-full"
        >
          <MoreVertical size={22} className="text-[#1F1F1F]" />
        </button>
      </div>

      {/* Heading */}
      <h1 className="px-4 pt-1 text-[28px] font-normal leading-tight text-[#1F1F1F]">
        Bank balance
      </h1>

      {/* Balance Card (2nd image style) */}
      <div className="mt-5 px-4">
        <div className="rounded-[20px] bg-[#F4F6FA] px-5 py-6">
          <p className="break-all text-[38px] font-normal leading-tight tracking-[-0.02em] text-[#1F1F1F]">
            {formatIndianBalance(account.balance)}
          </p>

          <div className="mt-5 flex items-end justify-between gap-3">
            <div className="min-w-0 leading-snug">
              <p className="text-[15px] font-medium text-[#1F1F1F]">
                {account.bankName}
                {account.last4 ? ` ••••${account.last4}` : ""}
              </p>
              <p className="mt-0.5 text-[14px] text-[#5F6368]">
                {account.accountType || "Savings account"}
              </p>
            </div>

            <BankLogoBox account={account} />
          </div>
        </div>
      </div>

      {/* Transaction History */}
      <div className="mt-7 flex items-center justify-between px-4">
        <h2 className="text-[22px] font-normal text-[#1F1F1F]">
          Transaction history
        </h2>
        <button
          type="button"
          onClick={() => navigate({ to: "/transactions" })}
          className="press flex items-center gap-0.5 text-[15px] font-medium text-[#0B57D0]"
        >
          See all <ChevronRight size={16} />
        </button>
      </div>

      <div className="mt-2">
        {recent.map((transaction) => (
          <TransactionRow
            key={transaction.id}
            transaction={transaction}
            contact={findContact(contacts, transaction.contactId)}
          />
        ))}
      </div>
    </div>
  );
}
