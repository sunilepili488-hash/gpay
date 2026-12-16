import { useNavigate } from "@tanstack/react-router";
import { Building2, ChevronRight, History } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";

export default function ManageMoney() {
  const navigate = useNavigate();

  const rows = [
    {
      label: "See transaction history",
      icon: History,
      onClick: () => navigate({ to: "/transactions" }),
    },
    {
      label: "Check bank balance",
      icon: Building2,
      onClick: () => navigate({ to: "/balance/pin" }),
    },
  ];

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Manage your money</SectionTitle>

      <div className="mt-2">
        {rows.map(({ label, icon: Icon, onClick }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            className="press flex h-[72px] w-full items-center gap-4 text-left"
          >
            <Icon size={24} strokeWidth={1.9} className="shrink-0 text-[#0B57D0]" />
            <span className="flex-1 text-[18px] text-[#1F1F1F]">{label}</span>
            <ChevronRight size={22} className="shrink-0 text-[#5F6368]" />
          </button>
        ))}
      </div>
    </section>
  );
}
