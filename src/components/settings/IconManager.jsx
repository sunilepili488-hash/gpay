import { useRef } from "react";
import { Pencil, Upload } from "lucide-react";
import AppIcon from "@/components/demo/AppIcon";
import { ICON_REGISTRY } from "@/components/demo/iconLibrary";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function IconManager() {
  const { overrides, openEditor, setOverride } = useCustomize();
  const fileRef = useRef(null);

  // Bulk import: a JSON mapping of { iconId: imageUrl }.
  const bulkImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const entries = Object.entries(parsed && typeof parsed === "object" ? parsed : {}).filter(
        ([, value]) => typeof value === "string" && /^(https:\/\/|data:image\/)/i.test(value)
      );
      if (!entries.length) {
        demoToast("No image links found in that file");
        return;
      }
      entries.forEach(([id, src]) => setOverride(id, { src, glyph: null }));
      demoToast(`${entries.length} icons updated`);
    } catch {
      demoToast("Could not read this file");
    }
  };

  return (
    <div className="px-4">
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="press mt-4 flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F]"
      >
        <Upload size={16} className="text-[#0B57D0]" /> Bulk import icons (JSON)
      </button>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={bulkImport} />

      {ICON_REGISTRY.map((group) => (
        <section key={group.group}>
          <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
            {group.group}
          </h2>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {group.items.map((item) => {
              const override = overrides[item.id] || {};
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-2 rounded-[14px] border border-[#E0E3E7] p-2"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[10px] bg-[#F4F7FC]">
                    <AppIcon id={item.id} icon={item.icon} size={20} label={item.label} editable={false} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] leading-tight text-[#1F1F1F]">
                      {override.label || item.label}
                    </span>
                    <span className="block truncate text-[11px] text-[#5F6368]">{item.id}</span>
                  </span>
                  <button
                    type="button"
                    aria-label={`Replace ${item.label}`}
                    onClick={() => openEditor(item.id, item.label)}
                    className="press grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"
                  >
                    <Pencil size={14} className="text-[#0B57D0]" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
