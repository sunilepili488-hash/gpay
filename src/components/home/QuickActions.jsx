import { useNavigate } from "@tanstack/react-router";
import { ArrowUpRight, Landmark, ScanLine, Smartphone } from "lucide-react";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function QuickActions() {
  const navigate = useNavigate();
  const { layout } = useCustomize();

  const actions = [
    { id: "home.scanQr", label: "Scan any QR code", icon: ScanLine, onClick: () => navigate({ to: "/scan" }) },
    { id: "home.payAnyone", label: "Pay anyone", icon: ArrowUpRight, onClick: () => navigate({ to: "/pay" }) },
    { id: "home.bankTransfer", label: "Bank transfer", icon: Landmark, onClick: () => demoToast() },
    { id: "home.mobileRecharge", label: "Mobile recharge", icon: Smartphone, onClick: () => demoToast() },
  ];

  return (
    <div className="mt-5 grid grid-cols-4 gap-2 px-4">
      {actions.map(({ id, label, icon, onClick }) => (
        <Tile
          key={id}
          iconId={id}
          icon={icon}
          label={label}
          onClick={onClick}
          size={72}
          iconSize={layout.iconSizes.mainActions}
          shape="rounded"
          tone="#D3E3FD"
          labelClassName="text-[15px]"
        />
      ))}
    </div>
  );
}
