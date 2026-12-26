
import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

export default function SizeControl({
  label,
  hint,
  value,
  min,
  max,
  step = 1,
  unit = "px",
  onChange,
  onReset,
}) {
  const [localValue, setLocalValue] = useState(value);
  const dragging = useRef(false);

  useEffect(() => {
    if (!dragging.current) {
      setLocalValue(value);
    }
  }, [value]);

  const commitValue = () => {
    dragging.current = false;
  };

  // Update the draft immediately on every slider movement. The control keeps
  // its exact dragged value instead of waiting for pointer-up to notify React.
  const updateValue = (nextValue) => {
    const next = Math.min(max, Math.max(min, Number(nextValue)));
    setLocalValue(next);
    onChange(next);
  };

  const changeByStep = (amount) => {
    const next = Math.min(max, Math.max(min, value + amount));
    setLocalValue(next);
    onChange(next);
  };

  const reset = () => {
    dragging.current = false;
    onReset();
  };

  return (
    <div className="border-b border-[#F1F3F4] py-4 last:border-b-0">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[16px] leading-tight text-[#1F1F1F]">
          {label}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          <span className="text-[14px] font-medium text-[#0B57D0]">
            {localValue}{unit}
          </span>

          {onReset ? (
            <button
              type="button"
              aria-label={`Reset ${label}`}
              onClick={reset}
              className="press grid h-7 w-7 place-items-center rounded-full"
            >
              <RotateCcw size={14} className="text-[#5F6368]" />
            </button>
          ) : null}
        </span>
      </div>

      {hint ? (
        <p className="mt-0.5 text-[12px] leading-snug text-[#5F6368]">
          {hint}
        </p>
      ) : null}

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          aria-label={`Decrease ${label}`}
          onClick={() => changeByStep(-step)}
          className="press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C4C7C5] text-[18px] leading-none text-[#0B57D0]"
        >
          −
        </button>

        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={localValue}
          aria-label={label}
          onPointerDown={() => {
            dragging.current = true;
          }}
          onChange={(event) => {
            updateValue(event.target.value);
          }}
          onPointerUp={commitValue}
          onPointerCancel={commitValue}
          onBlur={commitValue}
          onKeyUp={commitValue}
          className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-[#DADCE0] accent-[#0B57D0]"
        />

        <button
          type="button"
          aria-label={`Increase ${label}`}
          onClick={() => changeByStep(step)}
          className="press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C4C7C5] text-[18px] leading-none text-[#0B57D0]"
        >
          +
        </button>
      </div>
    </div>
  );
}
