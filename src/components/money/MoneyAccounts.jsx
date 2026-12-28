import { useNavigate } from "@tanstack/react-router";
import { useMoneyConfig } from "@/lib/demo/moneyConfig";
import { demoToast } from "@/lib/demo/toast";

function DefaultBankIcon({ name, color = "#1B85C7" }) {
  const isSbi = /state bank|sbi/i.test(name || "");
  if (isSbi) {
    return (
      <svg viewBox="0 0 36 36" className="h-7 w-7" aria-hidden="true">
        <circle cx="18" cy="18" r="14" fill="#1B85C7" />
        <circle cx="18" cy="18" r="3.4" fill="#FFFFFF" />
        <rect x="16.9" y="18" width="2.2" height="14" fill="#FFFFFF" />
      </svg>
    );
  }
  const letter = (name || "B").trim().charAt(0).toUpperCase();
  return (
    <span
      className="grid h-7 w-7 place-items-center rounded-full text-[13px] font-medium text-white"
      style={{ backgroundColor: color }}
    >
      {letter}
    </span>
  );
}

function CibilGaugeIcon() {
  return (
    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#EEF2F6]">
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden="true">
        <circle cx="20" cy="20" r="14" fill="none" stroke="#E0E3E7" strokeWidth="4" />
        <path
          d="M 8.5 23 A 12 12 0 0 1 13.5 10"
          fill="none"
          stroke="#EA4335"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 14.5 9.5 A 12 12 0 0 1 25.5 9.5"
          fill="none"
          stroke="#FBBC04"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M 26.5 10 A 12 12 0 0 1 31.5 23"
          fill="none"
          stroke="#1E8E3E"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path d="M 20 13 L 22.2 22.5 A 2.3 2.3 0 1 1 17.8 22.5 Z" fill="#444746" />
        <circle cx="20" cy="22" r="1.2" fill="#FFFFFF" />
      </svg>
    </span>
  );
}

export default function MoneyAccounts() {
 const { config, isReady } = useMoneyConfig();
  const { config } = useMoneyConfig();
  const { accounts, cibil } = config;

  if (!isReady) {
    return (
      <section className="mt-4 px-4" aria-busy="true">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 animate-pulse rounded-full bg-[#EEF1F6]" />
            <div className="space-y-2">
              <div className="h-4 w-40 animate-pulse rounded bg-[#EEF1F6]" />
              <div className="h-3.5 w-24 animate-pulse rounded bg-[#EEF1F6]" />
            </div>
          </div>
          <div className="h-4 w-24 animate-pulse rounded bg-[#EEF1F6]" />
        </div>
      </section>
    );
  }

  return (
    <section className="mt-4 px-4">
      <div className="space-y-5">
        {accounts.map((acc) => (
          <div key={acc.id} className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 items-start gap-3.5">
              <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-[#DADCE0] bg-white">
                {acc.logoUrl ? (
                  <img
                    src={acc.logoUrl}
                    alt={acc.bankName}
                    className="h-7 w-7 object-contain"
                  />
                ) : (
                  <DefaultBankIcon name={acc.bankName} color={acc.color} />
                )}
              </span>

              <div className="min-w-0 leading-snug">
                <p className="text-[16px] font-medium text-[#1F1F1F]">
                  {acc.bankName}
                </p>
                {acc.last4 ? (
                  <p className="text-[15px] font-medium text-[#1F1F1F]">
                    ••••{acc.last4}
                  </p>
                ) : null}
                <p className="mt-0.5 text-[14px] text-[#5F6368]">
                  {acc.accountType || "Savings account"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                navigate({ to: "/balance/pin", search: { account: acc.id } })
              }
              className="press shrink-0 pt-1 text-[14px] font-medium text-[#0B57D0]"
            >
              Check balance
            </button>
          </div>
        ))}

        {cibil?.enabled ? (
          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex min-w-0 items-center gap-3.5">
              <CibilGaugeIcon />
              <div className="min-w-0 leading-snug">
                <p className="text-[16px] font-medium text-[#1F1F1F]">
                  {cibil.title || "CIBIL score"}
                </p>
                <p className="text-[14px] text-[#5F6368]">
                  {cibil.subtitle || "No score yet"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => demoToast("CIBIL score details")}
              className="press shrink-0 text-[14px] font-medium text-[#0B57D0]"
            >
              {cibil.rightText || "Learn why"}
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
