import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import AppLogoSection from "@/components/settings/AppLogoSection";

export const Route = createFileRoute("/settings_/applogo")({
  head: () => ({ meta: [{ title: "Pay – App logo" }] }),
  component: AppLogoPage,
});

function AppLogoPage() {
  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">App logo</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Upload your own square logo, then download the icon pack for the installed app.
      </p>

      <AppLogoSection />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">No real money moves</p>
    </div>
  );
}
