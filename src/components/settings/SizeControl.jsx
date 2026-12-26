import { useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

function roundToStep(num, step) {
  const stepStr = String(step);
  const decimals = stepStr.includes(".") ? stepStr.split(".")[1].length : 0;
  return Number(num.toFixed(decimals));
}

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
  const localValueRef = useRef(value);
  const prevPropValueRef = useRef(value);
  const dragging = useRef(false);

  useEffect(() => {
    // Only sync from parent when prop actually changes externally and user isn't dragging.
    if (value !== prevPropValueRef.current) {
      prevPropValueRef.current = value;
      if (!dragging.current && value !== localValueRef.current) {
        localValueRef.current = value;
        setLocalValue(value);
      }
    }
  }, [value]);

  const clamp = (raw) => {
    const num = Number(raw);
    if (Number.isNaN(num)) return localValueRef.current;
    return roundToStep(Math.min(max, Math.max(min, num)), step);
  };

  const commitValue = () => {
    if (!dragging.current) return;
    dragging.current = false;
    const finalVal = localValueRef.current;
    prevPropValueRef.current = finalVal;
    onChange(finalVal);
  };

  const updateValue = (nextValue) => {
    const next = clamp(nextValue);
    if (next === localValueRef.current) return;
    localValueRef.current = next;
    prevPropValueRef.current = next;
    setLocalValue(next);
    onChange(next);
  };

  const changeByStep = (amount) => {
    dragging.current = false;
    const next = clamp(localValueRef.current + amount);
    localValueRef.current = next;
    prevPropValueRef.current = next;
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
          className="h-1.5 min-w-0 flex-1 touch-none cursor-pointer appearance-none rounded-full bg-[#DADCE0] accent-[#0B57D0]"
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
