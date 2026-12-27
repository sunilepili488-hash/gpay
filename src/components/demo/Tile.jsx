import AppIcon from "./AppIcon";
import { useCustomize } from "@/lib/demo/customize";

// Tile with a label underneath. The circle and the glyph inside it are sized
// separately, and the circle shrinks on very narrow screens instead of overflowing.
export default function Tile({
  iconId,
  icon,
  label,
  onClick,
  size = 64,
  iconSize,
  tone = "#E8EEF9",
  iconColor = "#1F1F1F",
  badge,
  shape = "circle",
  labelSize = 15,
  labelWeight = 400,
  className = "",
  tileClassName = "",
  labelClassName = "",
}) {
  const { overrides, globalScale } = useCustomize();
  const o = (iconId && overrides[iconId]) || {};
  if (iconId && o.hidden) return null;

  const box = Math.round(size * (globalScale || 1) * (o.tileSize || 1));
  const inner = iconSize ?? Math.round(box * 0.42);
  const text = o.label || label;
  const radius = shape === "circle" ? "rounded-full" : "rounded-[20px]";

  return (
    <button type="button" onClick={onClick} className={`press flex min-w-0 flex-col items-center gap-2 ${className}`}>
      <span
        className={`relative grid shrink-0 place-items-center ${radius} ${tileClassName}`}
        style={{
          width: box,
          maxWidth: "100%",
          aspectRatio: "1 / 1",
          backgroundColor: o.tileColor || tone,
        }}
      >
        <AppIcon
          id={iconId}
          icon={icon}
          size={inner}
          strokeWidth={1.8}
          color={iconColor}
          label={label}
        />
        {badge}
      </span>
      <span
        className={`clamp-2 text-center leading-tight text-[#1F1F1F] ${labelClassName}`}
        style={{ fontSize: labelSize, fontWeight: labelWeight }}
      >
        {text}
      </span>
    </button>
  );
}
