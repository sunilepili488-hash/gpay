import { Plus, Trash2 } from "lucide-react";
import SizeControl from "../SizeControl";
import ResetSection from "./ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";

export default function BannerHeaderControls() {
  const { layout, setLayout } = useCustomize();
  const header = layout.bannerHeader;
  const phrases = layout.searchPhrases;
  const setHeader = (patch) => setLayout({ bannerHeader: { ...header, ...patch } });

  return (
    <section>
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Banner header</h2>

      <SizeControl
        label="Search bar vertical position"
        value={header.searchY}
        min={-20}
        max={30}
        onChange={(value) => setHeader({ searchY: value })}
        onReset={() => setHeader({ searchY: DEFAULT_LAYOUT.bannerHeader.searchY })}
      />
      <SizeControl
        label="Profile icon vertical position"
        value={header.profileY}
        min={-20}
        max={30}
        onChange={(value) => setHeader({ profileY: value })}
        onReset={() => setHeader({ profileY: DEFAULT_LAYOUT.bannerHeader.profileY })}
      />
      <SizeControl
        label="Profile icon horizontal offset"
        value={header.profileX}
        min={-20}
        max={20}
        onChange={(value) => setHeader({ profileX: value })}
        onReset={() => setHeader({ profileX: DEFAULT_LAYOUT.bannerHeader.profileX })}
      />
      <SizeControl
        label="Profile icon size"
        value={header.profileSize}
        min={32}
        max={56}
        onChange={(value) => setHeader({ profileSize: value })}
        onReset={() => setHeader({ profileSize: DEFAULT_LAYOUT.bannerHeader.profileSize })}
      />
      <SizeControl
        label="Search bar height"
        value={header.searchHeight}
        min={44}
        max={60}
        onChange={(value) => setHeader({ searchHeight: value })}
        onReset={() => setHeader({ searchHeight: DEFAULT_LAYOUT.bannerHeader.searchHeight })}
      />

      <h3 className="mt-5 text-[12px] font-medium uppercase tracking-wide text-[#5F6368]">
        Search bar texts
      </h3>
      <p className="mt-1 text-[12px] text-[#5F6368]">Up to 5 phrases, shown one after another.</p>

      <div className="mt-2">
        {phrases.map((phrase, index) => (
          <div key={index} className="flex items-center gap-2 border-b border-[#F1F3F4] py-2">
            <input
              value={phrase}
              maxLength={40}
              aria-label={`Search phrase ${index + 1}`}
              onChange={(event) =>
                setLayout({
                  searchPhrases: phrases.map((item, i) => (i === index ? event.target.value : item)),
                })
              }
              className="h-10 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-3 text-[14px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
            />
            <button
              type="button"
              aria-label={`Remove phrase ${index + 1}`}
              disabled={phrases.length <= 1}
              onClick={() => setLayout({ searchPhrases: phrases.filter((_, i) => i !== index) })}
              className="press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C4C7C5] disabled:opacity-40"
            >
              <Trash2 size={15} className="text-[#5F6368]" />
            </button>
          </div>
        ))}

        <button
          type="button"
          disabled={phrases.length >= 5}
          onClick={() => setLayout({ searchPhrases: [...phrases, "New phrase"] })}
          className="press mt-3 flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F] disabled:opacity-40"
        >
          <Plus size={16} className="text-[#0B57D0]" /> Add phrase
        </button>
      </div>

      <SizeControl
        label="Phrase interval"
        value={layout.searchInterval}
        min={1.5}
        max={5}
        step={0.5}
        unit="s"
        onChange={(value) => setLayout({ searchInterval: value })}
        onReset={() => setLayout({ searchInterval: DEFAULT_LAYOUT.searchInterval })}
      />

      <ResetSection keys={["bannerHeader", "searchPhrases", "searchInterval"]} />
    </section>
  );
}
