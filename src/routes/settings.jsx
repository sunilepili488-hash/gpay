import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Image, LayoutGrid, ListOrdered, Receipt, Sliders, Smartphone, Sparkles, Users, Type } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import SettingsRow from "@/components/settings/SettingsRow";
import MoneyAccountsSection from "@/components/settings/MoneyAccountsSection";
import ProfileSection from "@/components/settings/ProfileSection";
import DataSection from "@/components/settings/DataSection";
import DemoDataSection from "@/components/settings/DemoDataSection";
import { Switch } from "@/components/ui/switch";
import { useCustomize } from "@/lib/demo/customize";

export const Route = createFileRoute("/settings")({
  head: () => ({ meta: [{ title: "Pay – Settings" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const navigate = useNavigate();
  const { askPin, setAskPin, splashEnabled, setSplashEnabled } = useCustomize();

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-12">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Settings</h1>
      </div>

      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Customize the app. Changes are saved on this device only.
      </p>

      <MoneyAccountsSection />

      <section>
        <h2 className="mt-6 px-4 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
          Look &amp; feel
        </h2>

        <div className="mt-1 px-4">
          <SettingsRow
            id="settings.appearance"
            icon={Sliders}
            title="Appearance"
            subtitle="Home sizes, transaction list, chat cards, You screen, fonts"
            onClick={() => navigate({ to: "/settings/appearance" })}
          />
          <SettingsRow
            id="settings.banner"
            icon={Image}
            title="Banner"
            subtitle="Image, colours, headings and multiple banners"
            onClick={() => navigate({ to: "/settings/banner" })}
          />
          <SettingsRow
            id="settings.homeText"
            icon={Type}
            title="Home screen text & icons"
            subtitle="Bill labels, font size, bold text and custom SVG icons"
            onClick={() => navigate({ to: "/settings/homecustom" })}
          />
          <SettingsRow
            id="settings.icons"
            icon={LayoutGrid}
            title="Icon manager"
            subtitle="Replace, resize, relabel or hide any icon"
            onClick={() => navigate({ to: "/settings/icons" })}
          />
          <SettingsRow
            id="settings.transactions"
            icon={ListOrdered}
            title="transactions"
            subtitle="Add, edit or delete payments"
            onClick={() => navigate({ to: "/settings/transactions" })}
          />
          <SettingsRow
            id="settings.people"
            icon={Users}
            title="Send money people"
            subtitle="Edit people, photos and each person’s receipt image or SVG"
            onClick={() => navigate({ to: "/settings/people" })}
          />
          <SettingsRow
            id="settings.receipt"
            icon={Receipt}
            title="Receipt style"
            subtitle="Your shop receipt image, fonts, sizes and extra rows"
            onClick={() => navigate({ to: "/settings/receipt" })}
          />
          <SettingsRow
            id="settings.logo"
            icon={Smartphone}
            title="App logo"
            subtitle="Splash logo, app icon and icon pack download"
            onClick={() => navigate({ to: "/settings/applogo" })}
            last
          />
        </div>
      </section>

      <section>
        <h2 className="mt-6 px-4 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
          Pay options
        </h2>
        <div className="mt-1 px-4">
          <SettingsRow
            id="settings.splash"
            icon={Smartphone}
            title="Show splash screen"
            subtitle="Show or skip the app opening screen"
            right={
              <Switch checked={splashEnabled} onCheckedChange={setSplashEnabled} aria-label="Show splash screen" />
            }
          />
          <SettingsRow
            id="settings.askPin"
            icon={Sparkles}
            title="Ask for PIN before paying"
            subtitle="Any 6 digits work. Nothing is verified."
            last
            right={
              <Switch checked={askPin} onCheckedChange={setAskPin} aria-label="Ask for PIN before paying" />
            }
          />
        </div>
      </section>

      <ProfileSection />
      <DataSection />
      <DemoDataSection />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">No real money moves</p>
    </div>
  );
}
