import { ChevronRight, Send } from "lucide-react";
import { inr } from "@/lib/demo/format";

// Bottom bar: blue "Pay" pill by default; once the message field is focused the
// pill collapses into a small chevron and a live "Pay <Name> ₹<n>" chip appears
// above the field while the typed text is a number.
export default function ChatComposer({
  draft,
  onDraft,
  onSend,
  onPay,
  firstName,
  focused,
  onFocus,
  onBlur,
  inputRef,
}) {
  const trimmed = draft.trim();
  const numeric = /^\d+(\.\d{1,2})?$/.test(trimmed) && Number(trimmed) > 0;

  return (
    <div className="border-t border-[#E0E3E7] bg-white px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2">
      {numeric ? (
        <div className="flex justify-center pb-2">
          <button
            type="button"
            onClick={() => onPay(Number(trimmed))}
            className="press rounded-full border border-[#C4C7C5] px-4 py-2 text-[18px] text-[#0B57D0]"
          >
            Pay {firstName} {inr(Number(trimmed))}
          </button>
        </div>
      ) : null}

      <div className="flex items-center gap-2">
        {focused ? (
          <button
            type="button"
            aria-label="Close message options"
            onClick={onBlur}
            className="press grid h-11 w-6 shrink-0 place-items-center"
          >
            <ChevronRight size={22} className="text-[#1F1F1F]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onPay()}
            className="press h-11 shrink-0 rounded-full bg-[#0B57D0] px-5 text-[16px] font-medium text-white"
          >
            Pay
          </button>
        )}

        <div className="flex h-11 min-w-0 flex-1 items-center rounded-full bg-[#F1F3F4] px-4">
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => onDraft(event.target.value)}
            onFocus={onFocus}
            onBlur={onBlur}
            onKeyDown={(event) => {
              if (event.key === "Enter") onSend();
            }}
            placeholder={focused ? "Send a message…" : "Message…"}
            aria-label="Message"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-[#1F1F1F] outline-none placeholder:text-[#5F6368]"
          />
        </div>

        <button
          type="button"
          aria-label="Send message"
          onClick={onSend}
          className="press grid h-11 w-9 shrink-0 place-items-center"
        >
          <Send size={24} className={trimmed ? "text-[#0B57D0]" : "text-[#5F6368]"} />
        </button>
      </div>
    </div>
  );
}
