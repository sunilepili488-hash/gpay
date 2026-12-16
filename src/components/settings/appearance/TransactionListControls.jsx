import SizeControl from "../SizeControl";
import FontPicker from "../FontPicker";
import ResetSection from "./ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";

export default function TransactionListControls() {
  const { layout, setLayout } = useCustomize();
  const tx = layout.txList;
  const set = (patch) => setLayout({ txList: { ...tx, ...patch } });

  return (
    <section>
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Transaction list
      </h2>

      <SizeControl
        label="Avatar circle size"
        value={tx.avatar}
        min={32}
        max={72}
        onChange={(avatar) => set({ avatar })}
        onReset={() => set({ avatar: DEFAULT_LAYOUT.txList.avatar })}
      />
      <SizeControl
        label="Avatar letter size"
        value={tx.letter}
        min={12}
        max={32}
        onChange={(letter) => set({ letter })}
        onReset={() => set({ letter: DEFAULT_LAYOUT.txList.letter })}
      />
      <SizeControl
        label="Row left/right gap"
        hint="Moves rows and month headers together."
        value={tx.gap}
        min={8}
        max={32}
        onChange={(gap) => set({ gap })}
        onReset={() => set({ gap: DEFAULT_LAYOUT.txList.gap })}
      />
      <SizeControl
        label="Name text size"
        value={tx.name}
        min={13}
        max={20}
        onChange={(name) => set({ name })}
        onReset={() => set({ name: DEFAULT_LAYOUT.txList.name })}
      />
      <SizeControl
        label="Amount text size"
        value={tx.amount}
        min={13}
        max={22}
        onChange={(amount) => set({ amount })}
        onReset={() => set({ amount: DEFAULT_LAYOUT.txList.amount })}
      />
      <SizeControl
        label="Date text size"
        value={tx.date}
        min={11}
        max={16}
        onChange={(date) => set({ date })}
        onReset={() => set({ date: DEFAULT_LAYOUT.txList.date })}
      />

      <FontPicker label="Name font" value={tx.nameFont} onChange={(nameFont) => set({ nameFont })} />
      <FontPicker label="Amount font" value={tx.amountFont} onChange={(amountFont) => set({ amountFont })} />

      <ResetSection keys={["txList"]} />
    </section>
  );
}
