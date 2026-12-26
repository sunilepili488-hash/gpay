import { useEffect, useState } from "react";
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
  const {
    layout,
    setLayout,
    beginLayoutDraft,
    saveLayout,
    discardLayoutDraft,
    endLayoutDraft,
    hasPendingLayout,
  } = useCustomize();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    beginLayoutDraft();
    return () => endLayoutDraft();
  }, [beginLayoutDraft, endLayoutDraft]);

  useEffect(() => {
    if (hasPendingLayout && saved) {
      setSaved(false);
    }
  }, [hasPendingLayout, saved]);

  const handleSave = () => {
    saveLayout();
    setSaved(true);
  };

  const handleDiscard = () => {
    discardLayoutDraft();
    setSaved(false);
  };

  return (
    <div className="px-4 pb-28">
      <HomeSizes />
      <BannerHeaderControls />
      <TransactionListControls />
      <ChatControls />
      <MoneyControls />
      <YouControls />

      <section>
        <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
          Fonts
        </h2>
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

      <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E5E7EB] bg-white/95 p-3 backdrop-blur">
        <div className="mx-auto flex max-w-xl gap-2">
          <button
            type="button"
            onClick={handleDiscard}
            disabled={!hasPendingLayout}
            className="h-12 flex-1 rounded-xl border border-[#DADCE0] bg-white text-[14px] font-semibold text-[#3C4043] disabled:opacity-40"
          >
            Discard
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasPendingLayout}
            className="h-12 flex-[1.5] rounded-xl bg-[#0B57D0] text-[15px] font-semibold text-white disabled:opacity-40"
          >
            Save Changes
          </button>
        </div>
        {saved && !hasPendingLayout && (
          <p className="mt-1 text-center text-[12px] font-medium text-[#137333]">
            Saved! Changes applied immediately.
          </p>
        )}
      </div>
    </div>
  );
}
