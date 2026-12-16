import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MoreVertical, ScanLine, Share2, ShieldCheck, X } from "lucide-react";
import { useDemo, findContact } from "@/lib/demo/store";
import { inr, longDateTimeLabel, twoDecimals } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/pay_/success/$txId")({
  head: () => ({ meta: [{ title: "Pay – Payment complete" }] }),
  component: PaySuccessPage,
});

function PaySuccessPage() {
  const { txId } = Route.useParams();
  const navigate = useNavigate();
  const { transactions, contacts } = useDemo();

  const transaction = transactions.find((t) => t.id === txId);

  if (!transaction) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-white px-6">
        <p className="text-[16px] text-[#5F6368]">This  payment was not found.</p>
        <button
          type="button"
          onClick={() => navigate({ to: "/home" })}
          className="press rounded-full bg-[#0B57D0] px-6 py-3 text-[15px] font-medium text-white"
        >
          Back to home
        </button>
      </div>
    );
  }

  const contact = findContact(contacts, transaction.contactId);
  const amountText = twoDecimals(transaction.amount);

  const share = async () => {
    const text = `I paid ${inr(transaction.amount)} to ${contact.name} on Pay ( – no real payment)`;
    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      demoToast("Copied");
    } catch {
      demoToast("Could not share");
    }
  };

  return (
    <div className="anim-fade flex min-h-[100dvh] flex-col bg-white">
      <div className="flex items-center justify-between px-2 pt-2">
        <button
          type="button"
          aria-label="Close"
          onClick={() => navigate({ to: "/person/$id", params: { id: contact.id } })}
          className="press grid h-11 w-11 place-items-center rounded-full"
        >
          <X size={24} className="text-[#1F1F1F]" />
        </button>
        <button
          type="button"
          aria-label="More options"
          onClick={() => demoToast()}
          className="press grid h-11 w-11 place-items-center rounded-full"
        >
          <MoreVertical size={22} className="text-[#1F1F1F]" />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="anim-pop grid h-[184px] w-[184px] place-items-center rounded-full bg-[#0B57D0]">
          <svg width="96" height="96" viewBox="0 0 48 48" aria-hidden="true">
            <path
              d="M12 25l8 8 16-18"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="60"
              strokeDashoffset="60"
              style={{ animation: "-draw 500ms ease-out 160ms forwards" }}
            />
          </svg>
        </div>

        <p className="anim-rise mt-8 text-[54px] font-normal leading-none tracking-tight text-[#1F1F1F]">
          ₹ {amountText}
        </p>

        <p className="anim-rise mt-7 text-[19px] text-[#5F6368]">Paid to</p>
        <p className="anim-rise mt-1 max-w-full truncate text-[34px] leading-tight text-[#1F1F1F]">
          {contact.name}
        </p>

        <p className="mt-2 flex max-w-full items-center gap-1.5 text-[15px] text-[#1F1F1F]">
          <ShieldCheck size={17} className="shrink-0 text-[#137333]" />
          <span className="truncate">
            <span className="text-[#5F6368]">Banking name: </span>
            {contact.fullBankingName}
          </span>
        </p>

        <p className="mt-2 text-[15px] text-[#5F6368]">{longDateTimeLabel(transaction.dateISO)}</p>

        <p className="mt-4 rounded-full bg-[#FEF7E0] px-4 py-1.5 text-[12px] font-medium text-[#B06000]">
          No real money moves
        </p>
      </div>

      <div className="px-6 pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={share}
            className="press flex h-[52px] items-center gap-2 rounded-full border border-[#C4C7C5] px-6 text-[16px] font-medium text-[#0B57D0]"
          >
            <Share2 size={18} /> Share
          </button>
          <button
            type="button"
            onClick={() => navigate({ to: "/scan" })}
            className="press flex h-[52px] items-center gap-2 rounded-full bg-[#0B57D0] px-6 text-[16px] font-medium text-white"
          >
            <ScanLine size={18} /> Open scanner
          </button>
        </div>

        <button
          type="button"
          onClick={() => navigate({ to: "/receipt/$id", params: { id: transaction.id } })}
          className="mt-3 text-[14px] text-[#0B57D0]"
        >
          View receipt
        </button>

        <p className="mt-4 text-[12px] text-[#5F6368]"> payments • Pay</p>
      </div>
    </div>
  );
}
