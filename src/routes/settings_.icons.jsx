import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import IconManager from "@/components/settings/IconManager";

export const Route = createFileRoute("/settings_/icons")({
  head: () => ({ meta: [{ title: "Pay – Icon manager" }] }),
  component: IconsPage,
});

function IconsPage() {
  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Icon manager</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Replace any icon with an image link, an upload, pasted SVG code or a built-in icon.
      </p>

      <IconManager />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]"> – no real money</p>
    </div>
  );
}
