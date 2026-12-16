import HomeSizes from "./appearance/HomeSizes";
import BannerHeaderControls from "./appearance/BannerHeaderControls";
import TransactionListControls from "./appearance/TransactionListControls";
import ChatControls from "./appearance/ChatControls";
import YouControls from "./appearance/YouControls";
import MoneyControls from "./appearance/MoneyControls";
import ResetSection from "./appearance/ResetSection";
import FontPicker from "./FontPicker";
import { useCustomize } from "@/lib/demo/customize";

export default function AppearanceControls() {
  const { layout, setLayout } = useCustomize();

  return (
    <div className="px-4">
      <HomeSizes />
      <BannerHeaderControls />
      <TransactionListControls />
      <ChatControls />
      <MoneyControls />
      <YouControls />

      <section>
        <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Fonts</h2>
        <p className="mt-1 text-[12px] leading-snug text-[#5F6368]">
          App font applies everywhere. Every element also has its own font picker.
        </p>
        <FontPicker
          label="App font"
          value={layout.fonts.body}
          onChange={(body) => setLayout({ fonts: { ...layout.fonts, body } })}
        />
        <ResetSection keys={["fonts"]} />
      </section>
    </div>
  );
}
