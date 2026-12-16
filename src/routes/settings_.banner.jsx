import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import BannerEditor from "@/components/settings/BannerEditor";
import MoneyBannerControls from "@/components/settings/appearance/MoneyBannerControls";

export const Route = createFileRoute("/settings_/banner")({
  head: () => ({ meta: [{ title: "Pay – Banner" }] }),
  component: BannerPage,
});

function BannerPage() {
  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Banner</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Add several banners and Home shows them as a swipeable carousel.
      </p>

      <BannerEditor />
      <MoneyBannerControls />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">No real money moves</p>
    </div>
  );
}
