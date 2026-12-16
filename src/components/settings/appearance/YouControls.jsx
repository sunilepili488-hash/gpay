import SizeControl from "../SizeControl";
import ResetSection from "./ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";

export default function YouControls() {
  const { layout, setLayout } = useCustomize();
  const you = layout.you;
  const set = (patch) => setLayout({ you: { ...you, ...patch } });

  return (
    <section>
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">You screen</h2>

      <SizeControl
        label="Text scale"
        value={you.textScale}
        min={80}
        max={120}
        unit="%"
        onChange={(textScale) => set({ textScale })}
        onReset={() => set({ textScale: DEFAULT_LAYOUT.you.textScale })}
      />
      <SizeControl
        label="Icon scale"
        value={you.iconScale}
        min={80}
        max={130}
        unit="%"
        onChange={(iconScale) => set({ iconScale })}
        onReset={() => set({ iconScale: DEFAULT_LAYOUT.you.iconScale })}
      />

      <ResetSection keys={["you"]} />
    </section>
  );
}
