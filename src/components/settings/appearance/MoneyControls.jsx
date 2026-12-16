import SizeControl from "../SizeControl";
import ResetSection from "./ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";

export default function MoneyControls() {
  const { layout, setLayout } = useCustomize();
  const money = layout.money;
  const set = (patch) => setLayout({ money: { ...money, ...patch } });

  return (
    <section>
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Money screen
      </h2>

      <SizeControl
        label="Account row size"
        value={money.rowHeight}
        min={56}
        max={110}
        onChange={(rowHeight) => set({ rowHeight })}
        onReset={() => set({ rowHeight: DEFAULT_LAYOUT.money.rowHeight })}
      />
      <SizeControl
        label="Text scale"
        value={money.textScale}
        min={80}
        max={120}
        unit="%"
        onChange={(textScale) => set({ textScale })}
        onReset={() => set({ textScale: DEFAULT_LAYOUT.money.textScale })}
      />
      <SizeControl
        label="Section title size"
        value={money.sectionTitle}
        min={20}
        max={40}
        onChange={(sectionTitle) => set({ sectionTitle })}
        onReset={() => set({ sectionTitle: DEFAULT_LAYOUT.money.sectionTitle })}
      />

      <ResetSection keys={["money"]} label="Reset money screen" />
    </section>
  );
}
