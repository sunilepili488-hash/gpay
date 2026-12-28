import { useNavigate } from "@tanstack/react-router";
import { Gift, History, Landmark, Rocket, Tag } from "lucide-react";
import AppIcon from "@/components/demo/AppIcon";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function ChipRow() {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const gap = Math.round(layout.chipGap);

  const chips = [
    {
      id: "chip.balance",
      title: "Bank balance",
      subtitle: "Check",
      icon: Landmark,
      onClick: () => navigate({ to: "/balance/pin" }),
    },
    {
      id: "chip.transactions",
      title: "Transactions",
      subtitle: "See all",
      icon: History,
      green: true,
      onClick: () => navigate({ to: "/transactions" }),
    },
    {
      id: "chip.lite",
      title: "Lite",
      subtitle: "Activate",
      icon: Rocket,
      blue: true,
      onClick: () => demoToast(),
    },
    { id: "chip.rewards", title: "Rewards", subtitle: "View", icon: Gift, onClick: () => demoToast() },
    { id: "chip.offers", title: "Offers", subtitle: "Explore", icon: Tag, onClick: () => demoToast() },
  ];

  return (
    <div
      id="chip-row-scroll"
      className="no-scrollbar mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 pr-4"
      style={{ paddingLeft: gap, scrollPaddingLeft: gap }}
    >
      {chips.map(({ id, title, subtitle, icon, green, blue, onClick }) => (
        <button
          key={id}
          id={
            id === "chip.transactions"
              ? "chip-transactions-btn"
              : id === "chip.balance"
                ? "chip-balance-btn"
                : undefined
          }
          type="button"
          onClick={onClick}
          className="press flex h-14 shrink-0 snap-start items-center gap-2 rounded-full border border-[#C4C7C5] bg-white pl-2 pr-4"
        >
          <span
            className={`grid h-9 w-9 place-items-center rounded-full ${
              green ? "bg-[#E6F4EA]" : "bg-[#E8F0FE]"
            }`}
          >
            <AppIcon
              id={id}
              icon={icon}
              size={18}
              color={green ? "#137333" : "#0B57D0"}
              label={`${title} chip`}
            />
          </span>
          <span className="text-left leading-tight">
            <span className="block whitespace-nowrap text-[11px] text-[#5F6368]">{title}</span>
            <span
              className={`block whitespace-nowrap text-[13px] font-medium ${
                blue ? "text-[#0B57D0]" : "text-[#1F1F1F]"
              }`}
            >
              {subtitle}
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
