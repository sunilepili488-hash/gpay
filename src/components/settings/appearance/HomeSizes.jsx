import { Flame } from "lucide-react";
import SizeControl from "../SizeControl";
import ResetSection from "./ResetSection";
import Tile from "@/components/demo/Tile";
import Avatar from "@/components/demo/Avatar";
import { useCustomize } from "@/lib/demo/customize";
import {
  ACTION_MAX,
  ACTION_MIN,
  CIRCLE_MAX,
  CIRCLE_MIN,
  DEFAULT_LAYOUT,
  ICON_MAX,
  ICON_MIN,
  LABEL_MAX,
  LABEL_MIN,
  LETTER_MAX,
  LETTER_MIN,
  TILE_MAX,
  TILE_MIN,
} from "@/lib/demo/layoutDefaults";

const SECTION_KEYS = [
  { key: "bills", icon: "iconBills", label: "Bills & recharges" },
  { key: "cards", icon: "iconCards", label: "Credit cards & loans" },
  { key: "travel", icon: "iconTravel", label: "Travel" },
  { key: "offers", icon: "iconOffers", label: "Offers & rewards" },
];

export default function HomeSizes() {
  const { layout, setLayout } = useCustomize();
  const { sendMoney, sections } = layout;

  const setSend = (patch) => setLayout({ sendMoney: { ...sendMoney, ...patch } });
  const setSection = (key, value) => setLayout({ sections: { ...sections, [key]: value } });
  const setAllCircles = (value) =>
    setLayout({ sections: { ...sections, bills: value, cards: value, travel: value, offers: value } });

  const average = Math.round((sections.bills + sections.cards + sections.travel + sections.offers) / 4);

  return (
    <section>
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Home sizes</h2>

      <div className="mt-2 flex items-center gap-4 rounded-[18px] bg-[#F4F7FC] p-3">
        <Avatar
          contact={{ name: "", color: "#E8710A" }}
          size={Math.min(sendMoney.circle, 62)}
          letterSize={sendMoney.letter}
          style={{ width: Math.min(sendMoney.circle, 62), height: Math.min(sendMoney.circle, 62) }}
          className="border border-[#DADCE0]"
        />
        <Tile
          iconId="bills.gas"
          icon={Flame}
          label=""
          size={Math.min(sections.bills, 62)}
          iconSize={sections.iconBills}
          tone="#FFFFFF"
          tileClassName="border border-[#DADCE0]"
          iconColor="#EF6C00"
          labelSize={1}
        />
      </div>

      <h3 className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#5F6368]">Send money</h3>

      <SizeControl
        label="Circle (avatar) size"
        hint="The whole circle grows; the grid stays four columns."
        value={sendMoney.circle}
        min={CIRCLE_MIN}
        max={CIRCLE_MAX}
        onChange={(circle) => setSend({ circle })}
        onReset={() => setSend({ circle: DEFAULT_LAYOUT.sendMoney.circle })}
      />
      <SizeControl
        label="Letter size"
        value={sendMoney.letter}
        min={LETTER_MIN}
        max={LETTER_MAX}
        onChange={(letter) => setSend({ letter })}
        onReset={() => setSend({ letter: DEFAULT_LAYOUT.sendMoney.letter })}
      />
      <SizeControl
        label="Name label size"
        value={sendMoney.label}
        min={LABEL_MIN}
        max={LABEL_MAX}
        onChange={(label) => setSend({ label })}
        onReset={() => setSend({ label: DEFAULT_LAYOUT.sendMoney.label })}
      />

      <h3 className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#5F6368]">
        Section circles &amp; icons
      </h3>

      <SizeControl
        label="All sections circle size"
        hint="Sets all four sections at once. Per-section sliders can still differ."
        value={average}
        min={TILE_MIN}
        max={TILE_MAX}
        onChange={setAllCircles}
        onReset={() =>
          setLayout({
            sections: {
              ...sections,
              bills: DEFAULT_LAYOUT.sections.bills,
              cards: DEFAULT_LAYOUT.sections.cards,
              travel: DEFAULT_LAYOUT.sections.travel,
              offers: DEFAULT_LAYOUT.sections.offers,
            },
          })
        }
      />

      {SECTION_KEYS.map(({ key, icon, label }) => (
        <div key={key} className="mt-2">
          <SizeControl
            label={`${label} circle size`}
            value={sections[key]}
            min={TILE_MIN}
            max={TILE_MAX}
            onChange={(value) => setSection(key, value)}
            onReset={() => setSection(key, DEFAULT_LAYOUT.sections[key])}
          />
          <SizeControl
            label={`${label} icon size`}
            value={sections[icon]}
            min={ICON_MIN}
            max={ICON_MAX}
            onChange={(value) => setSection(icon, value)}
            onReset={() => setSection(icon, DEFAULT_LAYOUT.sections[icon])}
          />
        </div>
      ))}

      <h3 className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#5F6368]">Main actions</h3>
      <SizeControl
        label="Main actions icons (top 4)"
        value={layout.iconSizes.mainActions}
        min={ACTION_MIN}
        max={ACTION_MAX}
        onChange={(value) => setLayout({ iconSizes: { ...layout.iconSizes, mainActions: value } })}
        onReset={() =>
          setLayout({ iconSizes: { ...layout.iconSizes, mainActions: DEFAULT_LAYOUT.iconSizes.mainActions } })
        }
      />

      <h3 className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#5F6368]">Spacing</h3>
      <SizeControl
        label="Chip row left gap"
        value={layout.chipGap}
        min={0}
        max={32}
        onChange={(chipGap) => setLayout({ chipGap })}
        onReset={() => setLayout({ chipGap: DEFAULT_LAYOUT.chipGap })}
      />
      <SizeControl
        label="Bottom space after last row"
        hint="Added below the last row, on top of the bottom nav."
        value={layout.bottomSpace}
        min={0}
        max={120}
        onChange={(bottomSpace) => setLayout({ bottomSpace })}
        onReset={() => setLayout({ bottomSpace: DEFAULT_LAYOUT.bottomSpace })}
      />

      <ResetSection keys={["sendMoney", "sections", "iconSizes", "chipGap", "bottomSpace"]} />
    </section>
  );
}
