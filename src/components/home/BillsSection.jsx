import { useNavigate } from "@tanstack/react-router";
import { ChevronRight, Droplet, Flame, Lightbulb, Smartphone, Tv, Zap } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

const PROVIDERS = [
  { id: "bills.gas", label: "Gas Agency ()", icon: Flame, color: "#EF6C00", pill: "Expiring in 4d", tone: "blue" },
  { id: "bills.gasCylinder", label: "Gas Cylinder ()", icon: Flame, color: "#1E88E5", pill: "Book now", tone: "blue" },
  { id: "bills.electricity", label: "Electricity ()", icon: Zap, color: "#C2185B", pill: "Due in 3d", tone: "orange" },
  { id: "bills.southernPower", label: "Southern Power ()", icon: Lightbulb, color: "#1565C0" },
];

const QUICK = [
  { id: "bills.recharge", label: "Mobile recharge", icon: Smartphone },
  { id: "bills.dth", label: "DTH / Cable TV", icon: Tv },
  { id: "bills.electricityQuick", label: "Electricity", icon: Lightbulb },
  { id: "bills.water", label: "Water", icon: Droplet },
];

export default function BillsSection() {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const size = layout.sections.bills;
  const iconSize = layout.sections.iconBills;
  const textSettings = layout.homeText?.bills || {};
  const tileText = (id) => textSettings[id] || {};

  return (
    <section className="mt-7 px-4">
      <SectionTitle
        action={
          <button
            type="button"
            onClick={() => navigate({ to: "/transactions" })}
            className="press flex items-center gap-0.5 text-[15px] font-medium text-[#0B57D0]"
          >
            Manage <ChevronRight size={18} />
          </button>
        }
      >
        Bills &amp; recharges
      </SectionTitle>

      <div className="mt-5 grid grid-cols-4 gap-x-2 gap-y-4">
        {PROVIDERS.map(({ id, label, icon, color, pill, tone }) => (
          <Tile
            key={id}
            iconId={id}
            icon={icon}
            label={label}
            onClick={() => demoToast()}
            size={size}
            iconSize={iconSize}
            tone="#FFFFFF"
            tileClassName="border border-[#DADCE0]"
            iconColor={color}
            labelSize={tileText(id).size || 13}
            labelWeight={tileText(id).weight || 400}
            badge={
              pill ? (
                <span
                  className={`absolute -top-2.5 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-[3px] text-[12px] font-medium leading-none ${
                    tone === "orange" ? "bg-[#FEEFC3] text-[#B06000]" : "bg-[#E8F0FE] text-[#0B57D0]"
                  }`}
                >
                  {pill}
                </span>
              ) : null
            }
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
        {QUICK.map(({ id, label, icon }) => (
          <Tile
            key={id}
            iconId={id}
            icon={icon}
            label={label}
            onClick={() => demoToast()}
            size={size}
            iconSize={iconSize}
            iconColor="#1F1F1F"
            labelSize={tileText(id).size || 13}
            labelWeight={tileText(id).weight || 400}
          />
        ))}
      </div>
    </section>
  );
}
