import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, ImageUp, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import SizeControl from "./SizeControl";
import ResetSection from "./appearance/ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";
import { fileToDataUrl } from "@/lib/demo/image";
import { demoToast } from "@/lib/demo/toast";

const EMPTY_BANNER = {
  heading: "New banner",
  subtitle: "Add your own text",
  cta: "Claim now",
  showArt: true,
  image: "",
  enabled: true,
};

function Field({ label, value, maxLength = 40, onChange, placeholder }) {
  return (
    <label className="mt-3 block">
      <span className="text-[12px] text-[#5F6368]">{label}</span>
      <input
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 h-10 w-full rounded-[10px] border border-[#C4C7C5] px-3 text-[14px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
      />
    </label>
  );
}

export default function BannerEditor() {
  const { layout, setLayout } = useCustomize();
  const banners = layout.banners;
  const [editingId, setEditingId] = useState(null);
  const fileRef = useRef(null);

  const update = (id, patch) =>
    setLayout({ banners: banners.map((banner) => (banner.id === id ? { ...banner, ...patch } : banner)) });

  const add = () => {
    const id = `b${Date.now().toString(36)}`;
    setLayout({ banners: [...banners, { ...EMPTY_BANNER, id }] });
    setEditingId(id);
  };

  const remove = (id) => {
    if (banners.length <= 1) {
      demoToast("Keep at least one banner");
      return;
    }
    setLayout({ banners: banners.filter((banner) => banner.id !== id) });
    if (editingId === id) setEditingId(null);
  };

  const move = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    const next = [...banners];
    [next[index], next[target]] = [next[target], next[index]];
    setLayout({ banners: next });
  };

  const uploadImage = async (id, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const image = await fileToDataUrl(file, 720);
      update(id, { image });
    } catch {
      demoToast("Could not use this image");
    }
  };

  return (
    <div className="px-4">
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Banners</h2>

      <div className="mt-2">
        {banners.map((banner, index) => {
          const editing = editingId === banner.id;
          return (
            <div key={banner.id} className="border-b border-[#F1F3F4] py-3">
              <div className="flex items-center gap-2">
                <span className="grid h-12 w-16 shrink-0 place-items-center overflow-hidden rounded-[8px] bg-[#E8F0FE]">
                  {banner.image ? (
                    <img src={banner.image} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="text-[10px] text-[#0B57D0]">Banner {index + 1}</span>
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] text-[#1F1F1F]">
                    {banner.heading || "Image only"}
                  </span>
                  <span className="block truncate text-[12px] text-[#5F6368]">
                    {banner.subtitle || "No subtitle"}
                  </span>
                </span>
                <button
                  type="button"
                  aria-label="Move banner up"
                  onClick={() => move(index, -1)}
                  disabled={index === 0}
                  className="press grid h-8 w-8 place-items-center rounded-full disabled:opacity-30"
                >
                  <ArrowUp size={16} className="text-[#5F6368]" />
                </button>
                <button
                  type="button"
                  aria-label="Move banner down"
                  onClick={() => move(index, 1)}
                  disabled={index === banners.length - 1}
                  className="press grid h-8 w-8 place-items-center rounded-full disabled:opacity-30"
                >
                  <ArrowDown size={16} className="text-[#5F6368]" />
                </button>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <Switch
                  checked={banner.enabled !== false}
                  onCheckedChange={(checked) => update(banner.id, { enabled: checked })}
                  aria-label="Show this banner"
                />
                <span className="flex-1 text-[13px] text-[#5F6368]">
                  {banner.enabled !== false ? "Shown" : "Hidden"}
                </span>
                <button
                  type="button"
                  onClick={() => setEditingId(editing ? null : banner.id)}
                  className="press rounded-[10px] border border-[#C4C7C5] px-3 py-1.5 text-[13px] text-[#1F1F1F]"
                >
                  {editing ? "Done" : "Edit"}
                </button>
                <button
                  type="button"
                  aria-label="Delete banner"
                  onClick={() => remove(banner.id)}
                  className="press grid h-8 w-8 place-items-center rounded-full"
                >
                  <Trash2 size={16} className="text-[#C5221F]" />
                </button>
              </div>

              {editing ? (
                <div className="mt-2 rounded-[14px] bg-[#F4F7FC] p-3">
                  <Field label="Heading" value={banner.heading} onChange={(value) => update(banner.id, { heading: value })} />
                  <Field
                    label="Subtitle"
                    value={banner.subtitle}
                    onChange={(value) => update(banner.id, { subtitle: value })}
                  />
                  <Field
                    label="Link text"
                    value={banner.cta}
                    maxLength={24}
                    onChange={(value) => update(banner.id, { cta: value })}
                  />
                  <Field
                    label="Image URL"
                    value={banner.image}
                    maxLength={300}
                    placeholder="https://…"
                    onChange={(value) => update(banner.id, { image: value })}
                  />

                  <div className="mt-3 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="press flex items-center gap-2 rounded-[10px] border border-[#C4C7C5] px-3 py-2 text-[13px] text-[#1F1F1F]"
                    >
                      <ImageUp size={15} className="text-[#0B57D0]" /> Upload image
                    </button>
                    {banner.image ? (
                      <button
                        type="button"
                        onClick={() => update(banner.id, { image: "" })}
                        className="press text-[13px] text-[#0B57D0]"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => uploadImage(banner.id, event)}
                  />

                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-[13px] text-[#1F1F1F]">Show illustration</span>
                    <Switch
                      checked={banner.showArt !== false}
                      onCheckedChange={(checked) => update(banner.id, { showArt: checked })}
                      aria-label="Show illustration"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>

      <button
        type="button"
        onClick={add}
        className="press mt-3 flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F]"
      >
        <Plus size={16} className="text-[#0B57D0]" /> Add another banner
      </button>

      <h2 className="mt-7 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Background &amp; image fit
      </h2>

      <div className="mt-2 flex items-center gap-2">
        {["cover", "contain"].map((fit) => (
          <button
            key={fit}
            type="button"
            onClick={() => setLayout({ bannerFit: fit })}
            className={`press rounded-[12px] border px-4 py-2 text-[14px] capitalize ${
              layout.bannerFit === fit
                ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]"
                : "border-[#C4C7C5] text-[#1F1F1F]"
            }`}
          >
            {fit === "cover" ? "Fill (cover)" : "Fit (contain)"}
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-3">
        <span className="text-[14px] text-[#1F1F1F]">Background colour</span>
        <input
          type="color"
          aria-label="Banner background colour"
          value={layout.bannerColor || "#D3E3FD"}
          onChange={(event) => setLayout({ bannerColor: event.target.value })}
          className="h-9 w-12 rounded-[8px] border border-[#C4C7C5] bg-white"
        />
        <button
          type="button"
          onClick={() => setLayout({ bannerColor: "" })}
          className="press text-[13px] text-[#0B57D0]"
        >
          Use default gradient
        </button>
      </div>

      <h2 className="mt-7 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Banner size</h2>

      <SizeControl
        label="Banner height"
        hint="Full width, square bottom corners."
        value={layout.bannerHeight}
        min={140}
        max={340}
        onChange={(bannerHeight) => setLayout({ bannerHeight })}
        onReset={() => setLayout({ bannerHeight: DEFAULT_LAYOUT.bannerHeight })}
      />

      <button
        type="button"
        onClick={() => {
          const width = typeof window !== "undefined" ? Math.min(window.innerWidth, 430) : 430;
          const height = Math.min(340, Math.max(140, Math.round((width * 9) / 16)));
          setLayout({ bannerHeight: height });
        }}
        className="press mt-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[13px] text-[#1F1F1F]"
      >
        Reset to 16:9
      </button>

      <SizeControl
        label="Illustration size"
        value={layout.bannerArtSize}
        min={60}
        max={140}
        unit="%"
        onChange={(bannerArtSize) => setLayout({ bannerArtSize })}
        onReset={() => setLayout({ bannerArtSize: DEFAULT_LAYOUT.bannerArtSize })}
      />

      <div className="flex items-center justify-between py-3">
        <span className="text-[14px] text-[#1F1F1F]">Show illustration</span>
        <Switch
          checked={banners.every((banner) => banner.showArt !== false)}
          onCheckedChange={(checked) =>
            setLayout({ banners: banners.map((banner) => ({ ...banner, showArt: checked })) })
          }
          aria-label="Show illustration on every banner"
        />
      </div>

      <ResetSection keys={["bannerHeight", "bannerArtSize", "bannerFit", "bannerColor"]} />
    </div>
  );
}
