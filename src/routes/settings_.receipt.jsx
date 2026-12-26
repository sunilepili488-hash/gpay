import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import ReceiptStyle from "@/components/settings/ReceiptStyle";
import PriceReceiptAssets from "@/components/settings/PriceReceiptAssets";

export const Route = createFileRoute("/settings_/receipt")({
  head: () => ({ meta: [{ title: "Pay – Receipt style" }] }),
  component: ReceiptStylePage,
});

function ReceiptStylePage() {
  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Receipt style</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Your own shop receipt image, plus the sizes, fonts and colours of every receipt line.
      </p>

      <ReceiptStyle />

      <div className="px-4">
        <PriceReceiptAssets />
      </div>

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">No real money moves</p>
    </div>
  );
}
