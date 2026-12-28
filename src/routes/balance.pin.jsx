import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check, Delete, Info, X } from "lucide-react";
import { findMoneyAccount, useMoneyConfig } from "@/lib/demo/moneyConfig";
import { getGlobalUpiLogo } from "@/components/receipt/EditableReceiptSvg";

export const Route = createFileRoute("/balance/pin")({
  validateSearch: (search) => ({
    account: typeof search?.account === "string" ? search.account : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay – Enter UPI PIN" }] }),
  component: BalancePinPage,
});

function BalancePinPage() {
  const navigate = useNavigate();
  const { account: accountKey } = Route.useSearch();
  const { config } = useMoneyConfig();
  const account = findMoneyAccount(accountKey, config.accounts);

  const [pin, setPin] = useState("");
  const upiLogo = getGlobalUpiLogo();

  const pressDigit = (d) => {
    setPin((prev) => (prev.length < 6 ? prev + d : prev));
  };

  const pressBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
  };

  const handleConfirm = () => {
    if (pin.length < 6) return;
    navigate({ to: "/balance/result", search: { account: account.id } });
  };

  const handleClose = () => {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      navigate({ to: "/money" });
    }
  };

  const accountTypeShort = (account.accountType || "SAVINGS")
    .replace(/\s*account$/i, "")
    .toUpperCase();

  return (
    <div className="anim-slide flex min-h-[100dvh] flex-col justify-between bg-[#F7F9FC]">
      {/* Top Section */}
      <div>
        {/* UPI Logo & Close Row */}
        <div className="flex items-center justify-between px-4 pt-3">
          {upiLogo ? (
            <img src={upiLogo} alt="UPI" className="h-6 w-auto object-contain" />
          ) : (
            <span className="flex items-center gap-1 text-[20px] font-bold italic tracking-tight text-[#444746]">
              UPI
              <span className="inline-block h-0 w-0 border-y-[6px] border-l-[7px] border-y-transparent border-l-[#F57C00]" />
              <span className="-ml-1 inline-block h-0 w-0 border-y-[6px] border-l-[7px] border-y-transparent border-l-[#2E7D32]" />
            </span>
          )}

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close"
            className="press grid h-10 w-10 place-items-center rounded-full text-[#444746]"
          >
            <X size={24} strokeWidth={1.8} />
          </button>
        </div>

        {/* Account Subtitle */}
        <p className="mt-1 px-4 text-[13px] font-medium text-[#5F6368]">
          {accountTypeShort}: {account.bankName}
          {account.last4 ? ` - ${account.last4}` : ""}
        </p>

        {/* Info Banner */}
        <div className="mx-4 mt-3 flex items-center justify-between gap-3 rounded-[14px] bg-[#E9EEF6] px-4 py-3.5">
          <p className="text-[15px] font-medium leading-snug text-[#202124]">
            You are checking your account
            <br />
            balance
          </p>
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[#5F6368]/40 bg-white/60 text-[15px] font-semibold text-[#444746]">
            ₹?
          </span>
        </div>

        {/* Enter PIN Dots */}
        <div className="mt-14 flex flex-col items-center px-6">
          <p className="text-[15px] font-medium text-[#3C4043]">Enter your PIN</p>

          <div className="mt-6 flex items-center gap-4">
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const filled = idx < pin.length;
              return (
                <span
                  key={idx}
                  className={`h-4 w-4 rounded-full transition-colors ${
                    filled
                      ? "bg-[#1A56B8]"
                      : "border-2 border-[#9AA0A6] bg-transparent"
                  }`}
                />
              );
            })}
          </div>

          <div className="mt-6">
            <Check
              size={22}
              strokeWidth={2.2}
              className={pin.length === 6 ? "text-[#1A56B8]" : "text-[#5F6368]"}
            />
          </div>
        </div>
      </div>

      {/* Bottom Security Note + Custom Keypad */}
      <div>
        <div className="mb-3 flex items-center justify-center gap-1.5 px-4 text-center text-[12px] text-[#5F6368]">
          <Info size={14} className="shrink-0" />
          <span>Never enter your UPI PIN to receive money</span>
        </div>

        <div className="bg-[#EEF2F7] px-3 pb-5 pt-3">
          <div className="grid grid-cols-3 gap-2.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => pressDigit(digit)}
                className="press flex h-[52px] items-center justify-center rounded-full bg-white text-[24px] font-normal text-[#1F1F1F] shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
              >
                {digit}
              </button>
            ))}

            {/* Backspace */}
            <button
              type="button"
              onClick={pressBackspace}
              aria-label="Backspace"
              className="press flex h-[52px] items-center justify-center rounded-full bg-[#D3DFEE] text-[#1F1F1F]"
            >
              <Delete size={22} strokeWidth={1.8} />
            </button>

            {/* Zero */}
            <button
              type="button"
              onClick={() => pressDigit("0")}
              className="press flex h-[52px] items-center justify-center rounded-full bg-white text-[24px] font-normal text-[#1F1F1F] shadow-[0_1px_1px_rgba(0,0,0,0.04)]"
            >
              0
            </button>

            {/* Blue Check Button */}
            <button
              type="button"
              onClick={handleConfirm}
              disabled={pin.length < 6}
              className={`press flex h-[52px] items-center justify-center rounded-full text-[16px] font-medium text-white transition-opacity ${
                pin.length === 6 ? "bg-[#0B469B]" : "bg-[#0B469B]/45"
              }`}
            >
              Check
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
