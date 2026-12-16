import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import AppearanceControls from "@/components/settings/AppearanceControls";

export const Route = createFileRoute("/settings_/appearance")({
  head: () => ({ meta: [{ title: "Pay – Appearance" }] }),
  component: AppearancePage,
});

function AppearancePage() {
  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Appearance</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Every change shows on Home straight away.
      </p>

      <AppearanceControls />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">No real money moves</p>
    </div>
  );
}
