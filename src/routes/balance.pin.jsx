import { createFileRoute, useNavigate } from "@tanstack/react-router";
import PinScreen from "@/components/balance/PinScreen";
import { findAccount } from "@/lib/demo/accounts";

export const Route = createFileRoute("/balance/pin")({
  validateSearch: (search) => ({
    account: typeof search?.account === "string" ? search.account : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay – Enter PIN" }] }),
  component: BalancePinPage,
});

function BalancePinPage() {
  const navigate = useNavigate();
  const { account: last4 } = Route.useSearch();
  const account = findAccount(last4);

  return (
    <PinScreen
      onConfirm={() => navigate({ to: "/balance/result", search: { account: account.last4 } })}
      header={
        <div className="flex items-center gap-3 rounded-[16px] border border-[#DADCE0] px-4 py-3">
          <span
            className="grid h-10 w-10 place-items-center rounded-full text-[16px] font-bold text-white"
            style={{ backgroundColor: account.color }}
          >
            {account.letter}
          </span>
          <span className="text-[16px] text-[#1F1F1F]"> Bank •••• {account.last4}</span>
        </div>
      }
    />
  );
}
