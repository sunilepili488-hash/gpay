import { useEffect, useState } from "react";
import { Check, ImageUp, Link2, X } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useCustomize } from "@/lib/demo/customize";
import { fileToDataUrl } from "@/lib/demo/image";
import { svgToDataUrl } from "@/lib/demo/svg";
import { ICON_MAP, ICON_NAMES } from "./iconLibrary";

export default function IconEditor() {
  const { editing, closeEditor, overrides, replaceOverride } = useCustomize();
  const [draft, setDraft] = useState(null);
  const [url, setUrl] = useState("");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");
  const [showLibrary, setShowLibrary] = useState(false);

  const editingId = editing?.id || null;

  useEffect(() => {
    if (!editingId) return;
    const initial = overrides[editingId] ? { ...overrides[editingId] } : null;
    setDraft(initial);
    setUrl(initial?.src && !initial.src.startsWith("data:") ? initial.src : "");
    setSvg("");
    setError("");
    setShowLibrary(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editingId]);

  if (!editing) return null;

  const o = draft || {};
  const previewSize = Math.round(46 * (o.size || 1));
  const Glyph = (o.glyph && ICON_MAP[o.glyph]) || null;

  const updateDraft = (patch) => {
    setDraft((prev) => ({ ...(prev || {}), ...patch }));
  };

  const applyUrl = () => {
    const value = url.trim();
    if (!/^(https:\/\/|data:image\/)/i.test(value)) {
      setError("Use an https:// image link");
      return;
    }
    const probe = new Image();
    probe.onload = () => {
      setError("");
      updateDraft({ src: value, glyph: null });
    };
    probe.onerror = () => setError("Could not load this image");
    probe.src = value;
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, 256);
      setUrl("");
      setError("");
      updateDraft({ src: dataUrl, glyph: null });
    } catch {
      setError("Could not read this image");
    }
    event.target.value = "";
  };

  const applySvg = () => {
    const dataUrl = svgToDataUrl(svg);
    if (!dataUrl) {
      setError("Paste a complete <svg>…</svg> element");
      return;
    }
    setError("");
    setUrl("");
    updateDraft({ src: dataUrl, glyph: null });
  };

  const handleSave = () => {
    const hasValues =
      draft &&
      Object.values(draft).some(
        (v) => v !== undefined && v !== null && v !== "" && v !== false
      );
    replaceOverride(editing.id, hasValues ? draft : null);
    closeEditor();
  };

  const cancel = () => {
    closeEditor();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center">
      <button type="button" aria-label="Close" onClick={cancel} className="absolute inset-0 bg-black/20" />

      <div className="relative max-h-[88vh] w-full max-w-[430px] overflow-y-auto rounded-t-[28px] border-t border-[#E0E3E7] bg-white px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-4">
        <div className="flex items-center justify-between">
          <p className="text-[20px] text-[#1F1F1F]">{o.label || editing.label || "Icon"}</p>
          <button
            type="button"
            aria-label="Close icon editor"
            onClick={cancel}
            className="press grid h-9 w-9 place-items-center rounded-full"
          >
            <X size={20} className="text-[#5F6368]" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-4 rounded-[18px] bg-[#F4F7FC] p-4">
          <span
            className="grid place-items-center rounded-[16px]"
            style={{ width: 74, height: 74, backgroundColor: o.tileColor || "#FFFFFF" }}
          >
            {o.src ? (
              <img src={o.src} alt="" style={{ width: previewSize, height: previewSize, objectFit: "contain" }} />
            ) : Glyph ? (
              <Glyph size={previewSize} strokeWidth={1.8} style={{ color: o.color || "#0B57D0" }} />
            ) : (
              <span className="text-[12px] text-[#5F6368]">Default</span>
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-[#5F6368]">Icon id</p>
            <p className="truncate text-[14px] text-[#1F1F1F]">{editing.id}</p>
          </div>
        </div>

        <div className="mt-5">
          <label htmlFor="icon-url" className="flex items-center gap-2 text-[15px] text-[#1F1F1F]">
            <Link2 size={16} className="text-[#0B57D0]" /> Image URL
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id="icon-url"
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              placeholder="https://…"
              className="h-11 min-w-0 flex-1 rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
            />
            <button
              type="button"
              onClick={applyUrl}
              className="press h-11 shrink-0 rounded-full bg-[#0B57D0] px-4 text-[14px] font-medium text-white"
            >
              Apply
            </button>
          </div>
          {error ? <p className="mt-1 text-[13px] text-[#C5221F]">{error}</p> : null}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <label className="press flex h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C4C7C5] text-[14px] text-[#1F1F1F]">
            <ImageUp size={16} className="text-[#0B57D0]" /> Upload from gallery
            <input type="file" accept="image/*" onChange={upload} className="hidden" />
          </label>
          <button
            type="button"
            onClick={() => setShowLibrary((v) => !v)}
            aria-expanded={showLibrary}
            className="press h-11 rounded-full border border-[#C4C7C5] text-[14px] text-[#1F1F1F]"
          >
            Built-in icons
          </button>
        </div>

        {showLibrary ? (
          <div className="mt-3 grid max-h-[190px] grid-cols-6 gap-2 overflow-y-auto rounded-[16px] border border-[#E0E3E7] p-3">
            {ICON_NAMES.map((name) => {
              const Item = ICON_MAP[name];
              return (
                <button
                  key={name}
                  type="button"
                  aria-label={name}
                  onClick={() => updateDraft({ glyph: name, src: null })}
                  className={`press grid h-11 w-full place-items-center rounded-[10px] border ${
                    o.glyph === name ? "border-[#0B57D0] bg-[#E8F0FE]" : "border-[#E0E3E7] bg-white"
                  }`}
                >
                  <Item size={18} className="text-[#3C4043]" />
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="mt-4">
          <label htmlFor="icon-svg" className="text-[15px] text-[#1F1F1F]">
            Paste SVG code
          </label>
          <textarea
            id="icon-svg"
            value={svg}
            onChange={(event) => setSvg(event.target.value)}
            rows={3}
            placeholder='<svg viewBox="0 0 24 24">…</svg>'
            className="mt-1.5 w-full rounded-[12px] border border-[#C4C7C5] px-3 py-2 font-mono text-[12px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
          />
          <button
            type="button"
            onClick={applySvg}
            className="press mt-2 h-10 w-full rounded-[12px] border border-[#C4C7C5] text-[14px] text-[#1F1F1F]"
          >
            Use this SVG
          </button>
        </div>

        <div className="mt-4">
          <Slider
            label="Icon size"
            min={50}
            max={200}
            value={Math.round((o.size || 1) * 100)}
            onChange={(value) => updateDraft({ size: value / 100 })}
          />
          <Slider
            label="Tile size"
            min={60}
            max={150}
            value={Math.round((o.tileSize || 1) * 100)}
            onChange={(value) => updateDraft({ tileSize: value / 100 })}
          />

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[15px] text-[#1F1F1F]">Hide this icon</span>
            <Switch
              checked={Boolean(o.hidden)}
              onCheckedChange={(checked) => updateDraft({ hidden: checked })}
              aria-label="Hide this icon"
            />
          </div>

          <div className="mt-4">
            <label htmlFor="icon-label" className="text-[15px] text-[#1F1F1F]">
              Label
            </label>
            <input
              id="icon-label"
              value={o.label || ""}
              onChange={(event) => updateDraft({ label: event.target.value })}
              placeholder={editing.label || "Label under the icon"}
              className="mt-1.5 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
            />
          </div>

          <div className="mt-4 flex items-center justify-between">
            <span className="text-[15px] text-[#1F1F1F]">Tile colour</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                aria-label="Tile colour"
                value={o.tileColor || "#F4F6FF"}
                onChange={(event) => updateDraft({ tileColor: event.target.value })}
                className="h-9 w-12 rounded-[8px] border border-[#C4C7C5] bg-white"
              />
              <button
                type="button"
                onClick={() => updateDraft({ tileColor: "" })}
                className="text-[13px] text-[#0B57D0]"
              >
                Clear
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            setDraft(null);
            setUrl("");
            setError("");
          }}
          className="press mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-[#C4C7C5] py-2.5 text-[14px] text-[#1F1F1F]"
        >
          Reset this icon
        </button>

        <button
          type="button"
          onClick={handleSave}
          className="press mt-3 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0B57D0] text-[16px] font-medium text-white"
        >
          <Check size={18} /> Save
        </button>
      </div>
    </div>
  );
}

function Slider({ label, min, max, value, onChange }) {
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between">
        <span className="text-[15px] text-[#1F1F1F]">{label}</span>
        <span className="text-[13px] text-[#5F6368]">{value}%</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(event) => onChange(Number(event.target.value))}
        className="mt-2 h-1.5 w-full touch-none cursor-pointer appearance-none rounded-full bg-[#DADCE0] accent-[#0B57D0]"
      />
    </div>
  );
}
