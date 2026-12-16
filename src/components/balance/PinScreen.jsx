import { useState } from "react";
import { Loader2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import NumericKeypad from "@/components/demo/NumericKeypad";

export default function PinScreen({
  title = "Enter PIN",
  subtitle = "app – enter any 6 digits. Nothing is verified.",
  header,
  confirmLabel = "Check",
  onConfirm,
}) {
  const [digits, setDigits] = useState("");
  const [loading, setLoading] = useState(false);

  const addDigit = (digit) => {
    if (loading) return;
    setDigits((prev) => (prev.length >= 6 ? prev : prev + digit));
  };

  const removeDigit = () => {
    if (loading) return;
    setDigits((prev) => prev.slice(0, -1));
  };

  const submit = () => {
    if (loading || digits.length !== 6) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onConfirm();
    }, 1000);
  };

  return (
    <div className="anim-slide flex h-[100dvh] flex-col bg-white">
      <div className="px-2 pt-2">
        <BackButton />
      </div>

      <div className="px-6 pt-2">
        <h1 className="text-[22px] font-normal text-[#1F1F1F]">{title}</h1>
        <p className="mt-1 text-[14px] leading-snug text-[#5F6368]">{subtitle}</p>
        {header ? <div className="mt-5">{header}</div> : null}
      </div>

      <div className="mt-8 flex items-center justify-center gap-3" aria-label="PIN dots">
        {Array.from({ length: 6 }).map((_, index) => (
          <span
            key={index}
            className={`h-[14px] w-[14px] rounded-full border-2 transition-colors ${
              index < digits.length ? "border-[#0B57D0] bg-[#0B57D0]" : "border-[#C4C7C5] bg-white"
            }`}
          />
        ))}
      </div>

      <div className="flex-1" />

      <button
        type="button"
        onClick={submit}
        disabled={digits.length !== 6 || loading}
        className="press mx-4 mb-4 flex h-[52px] items-center justify-center gap-2 rounded-full bg-[#0B57D0] text-[16px] font-medium text-white disabled:bg-[#E0E3E7] disabled:text-[#9AA0A6]"
      >
        {loading ? <Loader2 size={20} className="animate-spin" /> : null}
        {loading ? "Checking…" : confirmLabel}
      </button>

      <div className="pb-[calc(12px+env(safe-area-inset-bottom))]">
        <NumericKeypad onKey={addDigit} onBackspace={removeDigit} />
      </div>
    </div>
  );
}
