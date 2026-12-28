import { useNavigate } from "@tanstack/react-router";
import { Building2, ChevronRight, History } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";
import { useCustomize } from "@/lib/demo/customize";
import { svgToDataUrl } from "@/lib/demo/svg";

export default function ManageMoney({ onSeeTransactions, onCheckBalance }) {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const custom = layout.homeText?.moneyActions || {};
  const rows = [
    {
      id: "money.transactions",
      label: "See transaction history",
      icon: History,
      onClick: () => {
        if (onSeeTransactions) onSeeTransactions();
        else navigate({ to: "/transactions" });
      },
    },
    {
      id: "money.balance",
      label: "Check bank balance",
      icon: Building2,
      onClick: () => {
        if (onCheckBalance) onCheckBalance();
        else navigate({ to: "/balance/pin" });
      },
    },
  ];

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Manage your money</SectionTitle>
      <div className="mt-2">
        {rows.map(({ id, label, icon: Icon, onClick }) => {
          const setting = custom[id] || {};
          const svg = svgToDataUrl(setting.svg || "");
          return (
            <button
              key={id}
              type="button"
              onClick={onClick}
              className="press flex h-[72px] w-full items-center gap-4 text-left"
            >
              {svg ? (
                <img src={svg} alt="" className="h-6 w-6 shrink-0 object-contain" />
              ) : (
                <Icon size={24} strokeWidth={1.9} className="shrink-0 text-[#0B57D0]" />
              )}
              <span
                className="flex-1 text-[#1F1F1F]"
                style={{ fontSize: setting.size || 18, fontWeight: setting.weight || 400 }}
              >
                {setting.label || label}
              </span>
              <ChevronRight size={22} className="shrink-0 text-[#5F6368]" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
