import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Landmark, ScanLine, Smartphone } from "lucide-react";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { svgToDataUrl } from "@/lib/demo/svg";
import { demoToast } from "@/lib/demo/toast";

export default function QuickActions() {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const custom = layout.homeText?.quickActions || {};
  const actions = [
    { id: "home.scanQr", label: "Scan any\nQR code", icon: ScanLine, onClick: () => navigate({ to: "/scan" }) },
    { id: "home.payAnyone", label: "Pay\nanyone", icon: ArrowUpRight, onClick: () => navigate({ to: "/pay" }) },
    { id: "home.bankTransfer", label: "Bank\ntransfer", icon: Landmark, onClick: () => demoToast() },
    { id: "home.mobileRecharge", label: "Mobile\nrecharge", icon: Smartphone, onClick: () => demoToast() },
  ];
  return (
    <div className="mt-5 grid grid-cols-4 gap-2 px-4">
      {actions.map(({ id, label, icon: Icon, onClick }) => {
        const setting = custom[id] || {};
        const svg = svgToDataUrl(setting.svg || "");
        const rawLabel = setting.label || label;
        const displayLabel =
          id === "home.payAnyone" && rawLabel.trim().toLowerCase() === "pay anyone"
            ? rawLabel.trim().replace(/\s+/, "\n")
            : rawLabel;

        return (
          <div key={id} className="min-w-0">
            <button type="button" onClick={onClick} className="press flex w-full min-w-0 flex-col items-center gap-2">
              <span className="grid h-[72px] w-[72px] max-w-full shrink-0 place-items-center rounded-[20px] bg-[#D3E3FD]">
                {svg ? <img src={svg} alt="" className="h-[30px] w-[30px] object-contain" /> : <Icon size={layout.iconSizes.mainActions} strokeWidth={1.8} />}
              </span>
              <span
                className="clamp-2 whitespace-pre-line text-center leading-tight text-[#1F1F1F]"
                style={{ fontSize: setting.size || 15, fontWeight: setting.weight || 400 }}
              >
                {displayLabel}
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
