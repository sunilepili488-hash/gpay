import { useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import PayBrandLogo from "@/components/demo/PayBrandLogo";
import { pullMoneyConfigFromCloud } from "@/lib/demo/moneyConfig";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Pay" }] }),
  component: SplashPage,
});

function SplashPage() {
  const navigate = useNavigate();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    pullMoneyConfigFromCloud();
    const fadeTimer = setTimeout(() => setLeaving(true), 2200);
    const goTimer = setTimeout(() => navigate({ to: "/home" }), 2500);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(goTimer);
    };
  }, [navigate]);

  return (
    <div
      className={`relative flex h-[100dvh] flex-col items-center justify-center bg-white transition-opacity duration-300 ${
        leaving ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="anim-pop">
        <PayBrandLogo size={96} />
      </div>

      <div className="absolute bottom-[48px] left-0 right-0 flex flex-col items-center gap-1">
        <span className="text-[20px] font-medium text-[#80868B]">Pay</span>
        <span className="text-[11px] text-[#9AA0A6]"> app · no real money</span>
      </div>
    </div>
  );
}
