import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight, MoreVertical } from "lucide-react";
import TransactionRow from "@/components/tx/TransactionRow";
import { useDemo, findContact } from "@/lib/demo/store";
import {
  DEFAULT_BALANCE_STYLE,
  findMoneyAccount,
  formatIndianBalance,
  useMoneyConfig,
} from "@/lib/demo/moneyConfig";
import { getGlobalUpiLogo } from "@/components/receipt/EditableReceiptSvg";
import { demoToast } from "@/lib/demo/toast";

const GOOGLE_SANS =
  '"Google Sans", "Product Sans", "Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

const BALANCE_COLORS = {
  1: "#5F6368", // Very Light
  2: "#444746", // Light
  3: "#2B2D2F", // Normal
  4: "#1A1A1A", // Dark
  5: "#0D0D0D", // Extra Dark
};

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
  const { config, isReady } = useMoneyConfig();
  const { account: accountKey } = Route.useSearch();
  const account = findMoneyAccount(accountKey, config.accounts);

  const style = { ...DEFAULT_BALANCE_STYLE, ...(config.balanceStyle || {}) };
  const [scrolled, setScrolled] = useState(false);
  const [showHeaderTitle, setShowHeaderTitle] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const footerLogo = style.footerLogoUrl || getGlobalUpiLogo() || "/upi-logo.png";

  useEffect(() => {
    setLogoError(false);
  }, [footerLogo]);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const node = document.scrollingElement || document.documentElement;
      const y = node?.scrollTop || window.scrollY || 0;
      setScrolled(y > 8);
      setShowHeaderTitle(y > 38);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    measure();

    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-[100dvh] bg-white px-4 pt-16" aria-busy="true">
        <div className="h-7 w-40 animate-pulse rounded bg-[#EEF1F6]" />
        <div className="mt-5 h-[158px] w-full animate-pulse rounded-[20px] bg-[#F4F6FA]" />
      </div>
    );
  }

  const recent = [...transactions]
    .sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))
    .slice(0, 8);

  const formatted = formatIndianBalance(account.balance);
  const amountNumber = formatted.replace(/^₹/, "");

  const balanceWeight = Number(style.balanceWeight) || 400;
  const balanceDarkness = Math.min(5, Math.max(1, Number(style.balanceDarkness) || 3));
  const balanceColor = BALANCE_COLORS[balanceDarkness] || "#2B2D2F";
  const balanceSize = Number(style.balanceSize) || 36;
  const rupeeSize = Math.round(balanceSize * 0.78);
  const balanceGrad = balanceWeight <= 300 ? -40 : 0;

  const bankNameSize = Number(style.bankNameSize) || 15;
  const bankNameWeight = Number(style.bankNameWeight) || 500;
  const bankNameGrad = bankNameWeight <= 300 ? -35 : 0;

  const sideGap = Number(style.cardSideGap ?? 16);
  const cardMinHeight = Math.max(124, 158 + (Number(style.cardExtraHeight) || 0));
  const historyGap = Number(style.historyGap ?? 28);
  const footerLogoSize = Number(style.footerLogoSize) || 28;
  const footerLogoOffsetY = Number(style.footerLogoOffsetY ?? 0);

  return (
    <>
      {/* Fixed Header OUTSIDE anim-slide so transform doesn't scroll the header */}
      <div
        className="fixed inset-x-0 top-0 z-[100] mx-auto w-full max-w-[430px]"
        style={{ position: "fixed", top: 0 }}
      >
        <div
          className={`flex h-14 w-full items-center justify-between px-2 transition-[background-color,box-shadow] duration-200 ${
            scrolled
              ? "bg-[#EEF1F6] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              : "bg-white shadow-none"
          }`}
        >
          <div className="flex min-w-0 items-center gap-1">
            <button
              type="button"
              aria-label="Back to home"
              onClick={() => navigate({ to: "/home", replace: true })}
              className="press grid h-11 w-11 shrink-0 place-items-center rounded-full"
            >
              <ArrowLeft size={24} className="text-[#1F1F1F]" />
            </button>
            <span
              className={`truncate text-[20px] font-normal text-[#1F1F1F] transition-all duration-200 ${
                showHeaderTitle
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none translate-y-1.5 opacity-0"
              }`}
              style={{ fontFamily: GOOGLE_SANS }}
            >
              Bank balance
            </span>
          </div>

          <button
            type="button"
            aria-label="More options"
            onClick={() => demoToast()}
            className="press grid h-11 w-11 shrink-0 place-items-center rounded-full"
          >
            <MoreVertical size={22} className="text-[#1F1F1F]" />
          </button>
        </div>
      </div>

      {/* Animated Page Content */}
      <div className="anim-slide min-h-[100dvh] bg-white pb-3">
        {/* Space for fixed header */}
        <div className="h-14" aria-hidden="true" />

        {/* Main Heading */}
        <h1
          className={`px-4 pt-1 text-[28px] font-normal leading-tight text-[#1F1F1F] transition-opacity duration-200 ${
            showHeaderTitle ? "opacity-0" : "opacity-100"
          }`}
          style={{ fontFamily: GOOGLE_SANS }}
        >
          Bank balance
        </h1>

        {/* Grey Balance Card */}
        <div
          className="mt-5"
          style={{ paddingLeft: sideGap, paddingRight: sideGap }}
        >
          <div
            className="flex flex-col justify-between rounded-[20px] bg-[#F4F6FA] px-5 py-6"
            style={{ minHeight: cardMinHeight }}
          >
            <p
              className="break-all leading-tight tracking-[-0.02em]"
              style={{
                fontFamily: GOOGLE_SANS,
                fontWeight: balanceWeight,
                color: balanceColor,
                fontOpticalSizing: "auto",
                fontVariationSettings: `"GRAD" ${balanceGrad}`,
              }}
            >
              <span
                className="mr-0.5 align-baseline"
                style={{ fontSize: rupeeSize }}
              >
                ₹
              </span>
              <span style={{ fontSize: balanceSize }}>{amountNumber}</span>
            </p>

            <div className="mt-5 flex items-end justify-between gap-3">
              <div className="min-w-0 leading-snug">
                <p
                  className="text-[#1F1F1F]"
                  style={{
                    fontFamily: GOOGLE_SANS,
                    fontSize: bankNameSize,
                    fontWeight: bankNameWeight,
                    fontOpticalSizing: "auto",
                    fontVariationSettings: `"GRAD" ${bankNameGrad}`,
                  }}
                >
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
        <div
          className="flex items-center justify-between px-4"
          style={{ marginTop: historyGap }}
        >
          <h2
            className="text-[22px] font-normal text-[#1F1F1F]"
            style={{ fontFamily: GOOGLE_SANS }}
          >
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

        {/* Bottom Centered UPI Logo */}
        {style.showFooterLogo ? (
          <div
            className="relative z-10 flex justify-center px-4"
            style={{ marginTop: 16 + footerLogoOffsetY }}
          >
            {footerLogo && !logoError ? (
              <img
                src={footerLogo}
                alt="UPI"
                onError={() => setLogoError(true)}
                style={{ height: footerLogoSize, width: "auto" }}
                className="block max-w-[90%] object-contain"
              />
            ) : (
              <span
                className="font-bold tracking-[1.5px] text-[#5F6368]"
                style={{
                  fontFamily: GOOGLE_SANS,
                  fontSize: Math.max(12, Math.round(footerLogoSize * 0.55)),
                }}
              >
                UPI
              </span>
            )}
          </div>
        ) : null}
      </div>
    </>
  );
}
