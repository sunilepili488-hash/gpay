import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import HomeBanner from "@/components/home/HomeBanner";
import QuickActions from "@/components/home/QuickActions";
import ChipRow from "@/components/home/ChipRow";
import SendMoney from "@/components/home/SendMoney";
import BillsSection from "@/components/home/BillsSection";
import CreditCardsSection from "@/components/home/CreditCardsSection";
import TravelSection from "@/components/home/TravelSection";
import OffersSection from "@/components/home/OffersSection";
import ManageMoney from "@/components/home/ManageMoney";
import BottomNav from "@/components/demo/BottomNav";
import EditModeBar from "@/components/settings/EditModeBar";
import { useCustomize } from "@/lib/demo/customize";

export const Route = createFileRoute("/settings_/edit")({
  head: () => ({ meta: [{ title: "Pay – Edit icons" }] }),
  component: EditIconsPage,
});

function EditIconsPage() {
  const navigate = useNavigate();
  const { setEditMode, resetIcons } = useCustomize();

  useEffect(() => {
    setEditMode(true);
    return () => setEditMode(false);
  }, [setEditMode]);

  const done = () => {
    setEditMode(false);
    navigate({ to: "/settings" });
  };

  return (
    <div className="anim-fade min-h-[100dvh] bg-white pb-[200px] pt-[64px]">
      <HomeBanner />
      <QuickActions />
      <ChipRow />
      <SendMoney />
      <BillsSection />
      <CreditCardsSection />
      <TravelSection />
      <OffersSection />
      <ManageMoney />
      <BottomNav />
      <EditModeBar onDone={done} onReset={resetIcons} />
    </div>
  );
}
