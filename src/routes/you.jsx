import { createFileRoute } from "@tanstack/react-router";
import YouHeader from "@/components/you/YouHeader";
import RewardCards from "@/components/you/RewardCards";
import PaymentMethodsCard from "@/components/you/PaymentMethodsCard";
import YouRows from "@/components/you/YouRows";
import BottomNav from "@/components/demo/BottomNav";

export const Route = createFileRoute("/you")({
  head: () => ({ meta: [{ title: "Pay – You" }] }),
  component: YouPage,
});

function YouPage() {
  return (
    <div className="anim-fade min-h-[100dvh] bg-white pb-[140px]">
      <YouHeader />
      <RewardCards />
      <PaymentMethodsCard />
      <YouRows />
      <p className="px-4 pb-6 text-center text-[12px] font-medium text-[#5F6368]">
        No real money moves
      </p>
      <BottomNav />
    </div>
  );
}
