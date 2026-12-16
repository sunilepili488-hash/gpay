import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CircleHelp, CreditCard, Globe, HandHeart, QrCode, RefreshCw, Settings, UserCircle } from "lucide-react";
import AppIcon from "@/components/demo/AppIcon";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

const ROWS = [
  { id: "you.creditCards", title: "Pay with credit or debit cards", subtitle: "Contactless payments, bills, and more", icon: CreditCard, action: "Add" },
  { id: "you.qrCode", title: "Your QR code", subtitle: "use to receive money from any app", icon: QrCode, to: "/you/qr" },
  { id: "you.autopay", title: "Autopay", subtitle: "No pending requests", icon: RefreshCw },
  { id: "you.circle", title: "Circle", subtitle: "Help people you trust make payments", icon: HandHeart },
  { id: "you.settings", title: "Settings", subtitle: "", icon: Settings, to: "/settings" },
  { id: "you.account", title: "Manage account ()", subtitle: "", icon: UserCircle },
  { id: "you.help", title: "Get help", subtitle: "", icon: CircleHelp },
  { id: "you.language", title: "Language", subtitle: "English", icon: Globe, language: true },
];

export default function YouRows() {
  const navigate = useNavigate();
  const { overrides, layout } = useCustomize();
  const [language, setLanguage] = useState(false);
  const scale = layout.you.textScale / 100;
  const iconScale = layout.you.iconScale / 100;

  const open = (row) => {
    if (row.to) navigate({ to: row.to });
    else if (row.language) setLanguage(true);
    else demoToast();
  };

  return (
    <>
      <div className="mt-3 px-4">
        {ROWS.map((row) => {
          const o = overrides[row.id] || {};
          if (o.hidden) return null;
          return (
            <button
              key={row.id}
              type="button"
              onClick={() => open(row)}
              className="press flex w-full items-center gap-4 py-[15px] text-left"
            >
              <span className="grid w-6 shrink-0 place-items-center">
                <AppIcon
                  id={row.id}
                  icon={row.icon}
                  size={Math.round(24 * iconScale)}
                  color="#0B57D0"
                  label={row.title}
                />
              </span>
              <span className="min-w-0 flex-1">
                <span
                  className="block truncate font-medium leading-tight text-[#1F1F1F]"
                  style={{ fontSize: Math.round(17 * scale) }}
                >
                  {o.label || row.title}
                </span>
                {row.subtitle ? (
                  <span
                    className="mt-0.5 block truncate text-[#5F6368]"
                    style={{ fontSize: Math.round(14 * scale) }}
                  >
                    {row.subtitle}
                  </span>
                ) : null}
              </span>
              {row.action ? (
                <span
                  className="shrink-0 font-medium text-[#0B57D0]"
                  style={{ fontSize: Math.round(15 * scale) }}
                >
                  {row.action}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      {language ? (
        <div className="fixed inset-0 z-[60] flex items-end justify-center">
          <button type="button" aria-label="Close" onClick={() => setLanguage(false)} className="absolute inset-0 bg-black/20" />
          <div className="relative w-full max-w-[430px] rounded-t-[28px] bg-white px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
            <p className="text-[20px] text-[#1F1F1F]">Language</p>
            {[
              { label: "English", note: "Current" },
              { label: "हिन्दी", note: "" },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setLanguage(false);
                  demoToast("only");
                }}
                className="press flex w-full items-center justify-between border-b border-[#F1F3F4] py-4 text-left last:border-b-0"
              >
                <span className="text-[17px] text-[#1F1F1F]">{item.label}</span>
                <span className="text-[13px] text-[#5F6368]">{item.note}</span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </>
  );
}
