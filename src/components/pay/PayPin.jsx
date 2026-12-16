import { useState } from "react";
import { Loader2 } from "lucide-react";
import NumericKeypad from "@/components/demo/NumericKeypad";

export default function PayPin({ amount, paying, onConfirm }) {
  const [digits, setDigits] = useState("");

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center">
      <div className="absolute inset-0 bg-black/20" />

      <div className="relative w-full max-w-[430px] rounded-t-[28px] border-t border-[#E0E3E7] bg-white px-5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-5">
        <p className="text-[22px] text-[#1F1F1F]">Enter  PIN</p>
        <p className="mt-1 text-[13px] text-[#5F6368]">Enter any 6 digits. Nothing is verified.</p>

        <div className="mt-6 flex items-center justify-center gap-3" aria-label="PIN dots">
          {Array.from({ length: 6 }).map((_, index) => (
            <span
              key={index}
              className={`h-[14px] w-[14px] rounded-full border-2 ${
                index < digits.length ? "border-[#0B57D0] bg-[#0B57D0]" : "border-[#C4C7C5] bg-white"
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onConfirm}
          disabled={digits.length !== 6 || paying}
          className="press mt-6 flex h-14 w-full items-center justify-center gap-2 rounded-full bg-[#0B57D0] text-[18px] font-medium text-white disabled:bg-[#E0E3E7] disabled:text-[#9AA0A6]"
        >
          {paying ? <Loader2 size={20} className="animate-spin" /> : null}
          {paying ? "Paying…" : `Pay ₹${amount}`}
        </button>

        <div className="mt-2">
          <NumericKeypad
            onKey={(digit) => setDigits((prev) => (prev.length >= 6 ? prev : prev + digit))}
            onBackspace={() => setDigits((prev) => prev.slice(0, -1))}
          />
        </div>
      </div>
    </div>
  );
}
