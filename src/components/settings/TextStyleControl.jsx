import SizeControl from "./SizeControl";
import FontPicker from "./FontPicker";

const WEIGHTS = [
  { value: 400, label: "Regular" },
  { value: 500, label: "Medium" },
  { value: 700, label: "Bold" },
];

// Size + font + weight + colour for one receipt element.
export default function TextStyleControl({
  label,
  value,
  onChange,
  onReset,
  min,
  max,
  allowColor = true,
  allowWeight = true,
  text,
  onText,
  textLabel,
  hint,
}) {
  const set = (patch) => onChange({ ...value, ...patch });

  return (
    <div className="mt-3 rounded-[14px] bg-[#F9FAFD] p-3">
      <p className="text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">{label}</p>

      {onText ? (
        <label className="mt-2 block">
          <span className="text-[12px] text-[#5F6368]">{textLabel}</span>
          <input
            value={text}
            maxLength={40}
            onChange={(event) => onText(event.target.value)}
            className="mt-1 h-10 w-full rounded-[10px] border border-[#C4C7C5] px-3 text-[14px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
          />
        </label>
      ) : null}

      <SizeControl
        label="Size"
        hint={hint}
        value={value.size}
        min={min}
        max={max}
        onChange={(size) => set({ size })}
        onReset={onReset}
      />

      <FontPicker label="Font" value={value.font} onChange={(font) => set({ font })} />

      {allowWeight ? (
        <div className="flex items-center gap-2 py-3">
          <span className="text-[13px] text-[#5F6368]">Weight</span>
          {WEIGHTS.map((weight) => (
            <button
              key={weight.value}
              type="button"
              onClick={() => set({ weight: weight.value })}
              className={`press rounded-[10px] border px-2.5 py-1.5 text-[12px] ${
                value.weight === weight.value
                  ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]"
                  : "border-[#C4C7C5] text-[#1F1F1F]"
              }`}
            >
              {weight.label}
            </button>
          ))}
        </div>
      ) : null}

      {allowColor ? (
        <div className="flex items-center gap-3 pb-1 pt-1">
          <span className="text-[13px] text-[#5F6368]">Colour</span>
          <input
            type="color"
            aria-label={`${label} colour`}
            value={value.color || "#1F1F1F"}
            onChange={(event) => set({ color: event.target.value })}
            className="h-9 w-12 rounded-[8px] border border-[#C4C7C5] bg-white"
          />
        </div>
      ) : null}
    </div>
  );
}
