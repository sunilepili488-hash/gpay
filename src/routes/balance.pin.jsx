import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { findMoneyAccount, useMoneyConfig } from "@/lib/demo/moneyConfig";
import { getGlobalUpiLogo } from "@/components/receipt/EditableReceiptSvg";

const FIXED_UPI_PIN = "181920";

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
  const { config, isReady } = useMoneyConfig();
  const account = findMoneyAccount(accountKey, config.accounts);

  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState("");
  const [shake, setShake] = useState(false);
  const upiLogo = config.pinUpiLogoUrl || getGlobalUpiLogo() || "/upi-logo.png";

  if (!isReady) {
    return <div className="min-h-[100dvh] bg-[#F7F8FA]" aria-busy="true" />;
  }

  const pressDigit = (d) => {
    if (pinError) setPinError("");
    setPin((prev) => (prev.length < 6 ? prev + d : prev));
  };

  const pressBackspace = () => {
    if (pinError) setPinError("");
    setPin((prev) => prev.slice(0, -1));
  };

  const handleConfirm = () => {
    if (pin.length < 6) return;
    if (pin !== FIXED_UPI_PIN) {
      setPinError("Incorrect UPI PIN. Please try again.");
      setShake(true);
      setPin("");
      return;
    }
    setPinError("");
    navigate({
      to: "/balance/result",
      search: { account: account.id },
      replace: true,
    });
  };

  return (
    <div className="anim-slide flex min-h-[100dvh] flex-col justify-between bg-[#F7F8FA]">
      <style>{`
        @keyframes pinShake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
      `}</style>

      {/* Top Header + PIN Section */}
      <div>
        {/* Bank Name + UPI Logo Header */}
        <div className="flex items-start justify-between bg-[#F2F3F5] px-4 pb-3 pt-3.5">
          <div className="min-w-0 pr-3">
            <p className="truncate text-[16px] font-medium leading-tight text-[#202124]">
              {account.bankName}
            </p>
            <p className="mt-1 text-[17px] font-normal tracking-wide text-[#202124]">
              XXXX{account.last4 || "0000"}
            </p>
          </div>

          <div className="shrink-0 pt-0.5">
            {upiLogo ? (
              <img
                src={upiLogo}
                alt="UPI"
                className="h-10 max-w-[110px] object-contain"
              />
            ) : (
              <div className="flex flex-col items-end">
                <span className="flex items-center text-[24px] font-extrabold italic leading-none tracking-tight text-[#444746]">
                  UPI
                  <span className="ml-0.5 inline-block h-0 w-0 border-y-[8px] border-l-[9px] border-y-transparent border-l-[#F57C00]" />
                  <span className="-ml-1 inline-block h-0 w-0 border-y-[8px] border-l-[9px] border-y-transparent border-l-[#2E7D32]" />
                </span>
                <span className="mt-0.5 text-[6.5px] font-semibold tracking-wider text-[#5F6368]">
                  UNIFIED PAYMENTS INTERFACE
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Check Balance Strip */}
        <div className="border-y border-[#E2E4E8] bg-[#E8EAEE] px-4 py-2.5">
          <p className="text-[16px] font-normal text-[#202124]">Check Balance</p>
        </div>

        {/* ENTER 6-DIGIT UPI PIN */}
        <div className="mt-8 flex flex-col items-center px-5">
          <p className="text-[14px] font-medium tracking-[0.04em] text-[#3C4043]">
            ENTER 6-DIGIT UPI PIN
          </p>

          {/* 6 Underline Slots */}
          <div
            className="mt-10 flex w-full max-w-[330px] items-end justify-between gap-3"
            style={shake ? { animation: "pinShake 0.35s ease" } : undefined}
            onAnimationEnd={() => setShake(false)}
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => {
              const filled = idx < pin.length;
              const isCurrent = idx === pin.length;
              return (
                <div
                  key={idx}
                  className="flex flex-1 flex-col items-center justify-end"
                >
                  <div className="flex h-7 items-center justify-center">
                    {filled ? (
                      <span className="h-3.5 w-3.5 rounded-full bg-[#1F1F1F]" />
                    ) : null}
                  </div>
                  <span
                    className={`h-[2px] w-full rounded-full transition-colors ${
                      pinError
                        ? "bg-[#D93025]"
                        : isCurrent
                          ? "bg-[#1F1F1F]"
                          : filled
                            ? "bg-[#5F6368]"
                            : "bg-[#B8BDC4]"
                    }`}
                  />
                </div>
              );
            })}
          </div>

          {/* Wrong PIN Error */}
          <div className="mt-4 min-h-[20px] text-center">
            {pinError ? (
              <p className="text-[13px] font-medium text-[#D93025]" role="alert">
                {pinError}
              </p>
            ) : null}
          </div>

          {/* Yellow Security Warning Banner */}
          <div className="mt-8 flex w-full max-w-[340px] items-center gap-3 rounded-[16px] bg-[#F5E7BE] px-4 py-3.5">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#D99B00] text-[18px] font-bold text-white">
              !
            </span>
            <p className="text-center text-[13.5px] font-medium leading-[1.35] text-[#3B3422]">
              UPI PIN will keep your account secure from unauthorized access. Do
              not share this PIN with anyone.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Flat NPCI Keypad */}
      <div className="bg-[#EFEFEF] px-4 pb-5 pt-4">
        <div className="grid grid-cols-3 gap-y-4">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => pressDigit(digit)}
              className="press flex h-14 items-center justify-center text-[28px] font-normal text-[#1A237E]"
            >
              {digit}
            </button>
          ))}

          {/* Backspace */}
          <button
            type="button"
            onClick={pressBackspace}
            aria-label="Backspace"
            className="press flex h-14 items-center justify-center"
          >
            <svg viewBox="0 0 28 20" className="h-6 w-8" aria-hidden="true">
              <path
                d="M9 1H25C26.1 1 27 1.9 27 3V17C27 18.1 26.1 19 25 19H9L1.5 10L9 1Z"
                fill="#1A237E"
              />
              <path
                d="M14 6.5L21 13.5M21 6.5L14 13.5"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </button>

          {/* Zero */}
          <button
            type="button"
            onClick={() => pressDigit("0")}
            className="press flex h-14 items-center justify-center text-[28px] font-normal text-[#1A237E]"
          >
            0
          </button>

          {/* Dark Blue Circle Tick Button */}
          <div className="flex h-14 items-center justify-center">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={pin.length < 6}
              aria-label="Confirm PIN"
              className={`press grid h-14 w-14 place-items-center rounded-full bg-[#1A237E] text-white transition-opacity ${
                pin.length === 6 ? "opacity-100" : "opacity-60"
              }`}
            >
              <Check size={28} strokeWidth={2.6} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
