import { createFileRoute, useNavigate } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import TransactionGroups from "@/components/tx/TransactionGroups";
import { useDemo } from "@/lib/demo/store";
import { findAccount } from "@/lib/demo/accounts";
import { inr } from "@/lib/demo/format";

export const Route = createFileRoute("/balance/result")({
  validateSearch: (search) => ({
    account: typeof search?.account === "string" ? search.account : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay – Balance" }] }),
  component: BalanceResultPage,
});

function BalanceResultPage() {
  const navigate = useNavigate();
  const { balance, transactions, contacts } = useDemo();
  const { account: last4 } = Route.useSearch();
  const account = findAccount(last4);
  const shownBalance = account.live ? balance : account.balance;

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-10">
      <div className="px-2 pt-2">
        <BackButton fallback="/home" />
      </div>

      <div className="px-4">
        <div className="rounded-[24px] bg-[#F1F4FB] p-5">
          <div className="flex items-center gap-3">
            <span
              className="grid h-10 w-10 place-items-center rounded-full text-[16px] font-bold text-white"
              style={{ backgroundColor: account.color }}
            >
              {account.letter}
            </span>
            <span className="text-[16px] text-[#1F1F1F]"> Bank •••• {account.last4}</span>
          </div>

          <p className="mt-5 text-[14px] text-[#5F6368]">Available balance</p>
          <p className="mt-1 text-[40px] font-medium leading-none text-[#1F1F1F]">{inr(shownBalance)}</p>

          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-full bg-[#E8F0FE] px-3 py-1 text-[11px] font-medium tracking-wide text-[#0B57D0]">
              BALANCE
            </span>
            <span className="text-[12px] text-[#5F6368]"> – no real money</span>
          </div>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between px-4">
        <h2 className="text-[22px] text-[#1F1F1F]">Recent transactions</h2>
        <button
          type="button"
          onClick={() => navigate({ to: "/transactions" })}
          className="press text-[15px] font-medium text-[#0B57D0]"
        >
          See all
        </button>
      </div>

      <div className="mt-2">
        <TransactionGroups transactions={transactions} contacts={contacts} />
      </div>
    </div>
  );
}
