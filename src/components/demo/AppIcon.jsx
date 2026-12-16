import { useState } from "react";
import { Pencil } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import { ICON_MAP } from "./iconLibrary";

// Every customizable icon in the app renders through this component.
// A replaced image that fails to load falls back to the built-in glyph.
export default function AppIcon({
  id,
  icon: DefaultIcon,
  size = 24,
  strokeWidth = 1.8,
  color = "#0B57D0",
  label = "",
  className = "",
  editable = true,
}) {
  const { overrides, globalScale, editMode, openEditor } = useCustomize();
  const [brokenSrc, setBrokenSrc] = useState(null);
  const override = id ? overrides[id] || {} : {};

  if (override.hidden) return null;

  const px = Math.max(8, Math.round(size * (globalScale || 1) * (override.size || 1)));
  const Glyph = (override.glyph && ICON_MAP[override.glyph]) || DefaultIcon;
  const src = override.src && override.src !== brokenSrc ? override.src : "";

  const inner = src ? (
    <img
      src={src}
      alt=""
      draggable={false}
      onError={() => setBrokenSrc(src)}
      className="object-contain"
      style={{ width: px, height: px, objectFit: "contain" }}
    />
  ) : Glyph ? (
    <Glyph size={px} strokeWidth={strokeWidth} style={{ color: override.color || color }} />
  ) : null;

  if (!editMode || !editable || !id) return inner;

  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        openEditor(id, override.label || label);
      }}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === "") {
          event.preventDefault();
          openEditor(id, override.label || label);
        }
      }}
      className={`relative inline-flex items-center justify-center rounded-[8px] ${className}`}
      style={{ outline: "1px dashed #0B57D0", outlineOffset: 3 }}
    >
      {inner}
      <span className="absolute -right-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-[#0B57D0] text-white">
        <Pencil size={9} />
      </span>
    </span>
  );
}
