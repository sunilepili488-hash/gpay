import { useNavigate } from "@tanstack/react-router";
import { ACCOUNTS, CREDIT_SCORE } from "@/lib/demo/accounts";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";

// Dark circular gauge used on the credit-score row.
function GaugeIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
      <circle cx="28" cy="28" r="28" fill="#00344D" />
      <circle
        cx="28"
        cy="28"
        r="18"
        fill="none"
        stroke="#3C6B84"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="85 113"
        transform="rotate(135 28 28)"
      />
      <circle
        cx="28"
        cy="28"
        r="18"
        fill="none"
        stroke="#4CD07D"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray="70 113"
        transform="rotate(135 28 28)"
      />
      <circle cx="28" cy="28" r="6" fill="#E8F0FE" />
    </svg>
  );
}

export default function MoneyAccounts() {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const money = layout.money;
  const scale = (money.textScale || 100) / 100;
  const rowHeight = money.rowHeight;

  return (
    <div className="mt-1">
      {ACCOUNTS.map((account) => (
        <div
          key={account.id}
          className="flex items-center gap-3 border-b border-[#F1F3F4] px-4"
          style={{ minHeight: rowHeight }}
        >
          <span
            className="grid shrink-0 place-items-center rounded-full border border-[#DADCE0] font-medium text-white"
            style={{ width: 56, height: 56, backgroundColor: account.color, fontSize: 24 }}
          >
            {account.letter}
          </span>
          <span className="min-w-0 flex-1">
            <span
              className="block truncate text-[#1F1F1F]"
              style={{ fontSize: Math.round(22 * scale), fontFamily: fontStack(layout.fonts.body) }}
            >
              Bank ••••{account.last4}
            </span>
            <span
              className="mt-0.5 block truncate text-[#5F6368]"
              style={{ fontSize: Math.round(14 * scale) }}
            >
              {account.type}
            </span>
          </span>
          <button
            type="button"
            onClick={() =>
              navigate({ to: "/balance/pin", search: { account: account.last4 } })
            }
            className="press shrink-0 text-[#0B57D0]"
            style={{ fontSize: Math.round(18 * scale), fontWeight: 500 }}
          >
            Check balance
          </button>
        </div>
      ))}

      <div
        className="flex items-center gap-3 px-4"
        style={{ minHeight: rowHeight }}
      >
        <GaugeIcon />
        <span className="min-w-0 flex-1">
          <span
            className="block truncate text-[#1F1F1F]"
            style={{ fontSize: Math.round(22 * scale) }}
          >
            Credit score
          </span>
          <span className="mt-0.5 block truncate text-[#5F6368]" style={{ fontSize: Math.round(14 * scale) }}>
            Tap for full report
          </span>
        </span>
        <span className="shrink-0 text-right">
          <span className="block text-[#1F1F1F]" style={{ fontSize: Math.round(24 * scale), fontWeight: 500 }}>
            {CREDIT_SCORE.value}
          </span>
          <span className="block text-[#137333]" style={{ fontSize: Math.round(14 * scale) }}>
            {CREDIT_SCORE.label}
          </span>
        </span>
      </div>
    </div>
  );
}
