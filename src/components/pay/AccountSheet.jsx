import { useState } from "react";
import { ChevronDown, ChevronUp, Loader2 } from "lucide-react";
import { ACCOUNTS } from "@/lib/demo/accounts";

export default function AccountSheet({ amount, paying, onClose, onPay }) {
  const [open, setOpen] = useState(false);
  const [accountId, setAccountId] = useState(ACCOUNTS[0].id);
  const account = ACCOUNTS.find((a) => a.id === accountId) || ACCOUNTS[0];

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/20" />

      <div className="relative w-full max-w-[430px] rounded-t-[28px] border-t border-[#E0E3E7] bg-white px-6 pb-[calc(16px+env(safe-area-inset-bottom))] pt-5">
        <p className="text-[22px] leading-tight text-[#1F1F1F]">Choose account to pay with</p>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-4 flex w-full items-center gap-4 py-2 text-left"
        >
          <span className="grid h-[60px] w-[60px] shrink-0 place-items-center rounded-[14px] border border-[#DADCE0] text-[24px] font-bold text-[#0B57D0]">
            D
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[21px] font-medium tracking-wide text-[#1F1F1F]">
              Bank •••• {account.last4}
            </span>
            <span className="mt-0.5 block text-[14px] text-[#5F6368]">{account.type}</span>
          </span>
          {open ? (
            <ChevronUp size={22} className="shrink-0 text-[#5F6368]" />
          ) : (
            <ChevronDown size={22} className="shrink-0 text-[#5F6368]" />
          )}
        </button>

        {open ? (
          <div className="mt-1 overflow-hidden rounded-[16px] border border-[#E0E3E7]">
            {ACCOUNTS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setAccountId(item.id);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-3 border-b border-[#F1F3F4] px-4 py-3 text-left last:border-b-0"
              >
                <span
                  className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${
                    item.id === account.id ? "border-[#0B57D0]" : "border-[#C4C7C5]"
                  }`}
                >
                  {item.id === account.id ? <span className="h-2.5 w-2.5 rounded-full bg-[#0B57D0]" /> : null}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] text-[#1F1F1F]">
                    Bank •••• {item.last4}
                  </span>
                  <span className="block text-[12px] text-[#5F6368]">{item.type}</span>
                </span>
              </button>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => onPay(account)}
          disabled={paying}
          className="press mt-5 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#0B57D0] text-[18px] font-medium text-white disabled:opacity-90"
        >
          {paying ? <Loader2 size={20} className="animate-spin" /> : null}
          {paying ? "Paying…" : `Pay ₹${amount}`}
        </button>

        <div className="mt-4 flex items-center justify-center gap-3 text-[12px] text-[#5F6368]">
          <span className="grid h-6 w-6 place-items-center rounded-full border border-[#DADCE0] text-[12px] font-bold text-[#0B57D0]">
            D
          </span>
          <span className="h-4 w-px bg-[#DADCE0]" />
          <span> payments • Pay</span>
        </div>
      </div>
    </div>
  );
}
