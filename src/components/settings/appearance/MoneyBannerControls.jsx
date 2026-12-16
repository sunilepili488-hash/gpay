import { useRef } from "react";
import { ImageUp, Trash2 } from "lucide-react";
import SizeControl from "../SizeControl";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";
import { fileToDataUrl } from "@/lib/demo/image";
import { demoToast } from "@/lib/demo/toast";

// Settings > Banner > Money banner
export default function MoneyBannerControls() {
  const { layout, setLayout } = useCustomize();
  const money = layout.money;
  const set = (patch) => setLayout({ money: { ...money, ...patch } });
  const fileRef = useRef(null);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, 900);
      set({ bannerImage: dataUrl });
    } catch {
      demoToast("Could not use this image");
    }
  };

  return (
    <section className="px-4">
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Money banner
      </h2>

      <SizeControl
        label="Banner height"
        value={money.bannerHeight}
        min={120}
        max={340}
        onChange={(bannerHeight) => set({ bannerHeight })}
        onReset={() => set({ bannerHeight: DEFAULT_LAYOUT.money.bannerHeight })}
      />
      <SizeControl
        label="Title size"
        value={money.bannerTitleSize}
        min={24}
        max={64}
        onChange={(bannerTitleSize) => set({ bannerTitleSize })}
        onReset={() => set({ bannerTitleSize: DEFAULT_LAYOUT.money.bannerTitleSize })}
      />
      <SizeControl
        label="Title vertical position"
        value={money.bannerTitleY}
        min={-40}
        max={40}
        onChange={(bannerTitleY) => set({ bannerTitleY })}
        onReset={() => set({ bannerTitleY: DEFAULT_LAYOUT.money.bannerTitleY })}
      />

      <label className="mt-4 block">
        <span className="text-[13px] text-[#5F6368]">Title text</span>
        <input
          value={money.bannerTitle}
          onChange={(event) => set({ bannerTitle: event.target.value })}
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <label className="mt-3 block">
        <span className="text-[13px] text-[#5F6368]">Image URL</span>
        <input
          value={money.bannerImage.startsWith("data:") ? "" : money.bannerImage}
          onChange={(event) => set({ bannerImage: event.target.value })}
          placeholder="https://…"
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[14px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="press flex h-10 items-center gap-2 rounded-full border border-[#C4C7C5] px-4 text-[13px] text-[#1F1F1F]"
        >
          <ImageUp size={15} className="text-[#0B57D0]" /> Replace image
        </button>
        {money.bannerImage ? (
          <button
            type="button"
            onClick={() => set({ bannerImage: "" })}
            className="press flex h-10 items-center gap-2 rounded-full border border-[#C4C7C5] px-4 text-[13px] text-[#1F1F1F]"
          >
            <Trash2 size={15} className="text-[#C5221F]" /> Remove
          </button>
        ) : null}
        <input ref={fileRef} type="file" accept="image/*" onChange={upload} className="hidden" />
      </div>
    </section>
  );
}
