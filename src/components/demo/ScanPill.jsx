import { useNavigate } from "@tanstack/react-router";
import AppIcon from "./AppIcon";
import { ScanLine } from "lucide-react";

export default function ScanPill({ visible = true }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate({ to: "/scan" })}
      style={{ bottom: "calc(88px + env(safe-area-inset-bottom))" }}
      className={`press fixed left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-[20px] bg-[#D3E3FD] px-5 py-3 shadow-[0_6px_18px_rgba(11,87,208,0.22)] transition-all duration-200 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 scale-95 opacity-0"
      }`}
    >
      <AppIcon id="home.scanPill" icon={ScanLine} size={22} color="#0B57D0" label="Scan QR pill" />
      <span className="text-[17px] font-medium text-[#0B57D0]">Scan QR</span>
    </button>
  );
}
