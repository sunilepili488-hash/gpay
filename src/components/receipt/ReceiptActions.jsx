
import { useState } from "react";
import { CircleHelp, Share2, UserPlus } from "lucide-react";
import { inr } from "@/lib/demo/format";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

// Fixed full-width action footer
export default function ReceiptActions({ transaction, contact }) {
  const { layout } = useCustomize();
  const receipt = layout.receipt;
  const [splitOpen, setSplitOpen] = useState(false);
  const [people, setPeople] = useState(2);

  const share = async () => {
    const text = `Receipt: ${inr(transaction.amount)} to ${contact.name} on Pay (Demo – no real payment)`;

    try {
      if (navigator.share) {
        await navigator.share({ text });
        return;
      }

      await navigator.clipboard.writeText(text);
      demoToast("Copied");
    } catch (error) {
      if (error?.name !== "AbortError") {
        demoToast("Could not share");
      }
    }
  };

  const perPerson = (Number(transaction.amount) || 0) / people;

  const buttonStyle = {
    height: receipt.actionHeight,
    fontSize: receipt.actionText,
  };

  const buttonClass =
    "press flex min-w-0 items-center justify-center gap-1 whitespace-nowrap rounded-[10px] border border-[#C4C7C5] px-1 text-[12px] text-[#1F1F1F]";

  return (
    <>
      {/* Fixed bottom action footer */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] w-full rounded-none border-t border-[#E0E3E7] bg-white pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 shadow-[0_-4px_12px_rgba(0,0,0,0.08)]">

        <div className="grid grid-cols-3 gap-2 px-2">

          {/* Having issues */}
          <button
            type="button"
            onClick={() => demoToast()}
            style={buttonStyle}
            className={buttonClass}
          >
            <CircleHelp
              size={16}
              className="shrink-0 text-[#0B57D0]"
            />
            <span className="truncate">Having issues?</span>
          </button>

          {/* Share */}
          <button
            type="button"
            onClick={share}
            style={buttonStyle}
            className={buttonClass}
          >
            <Share2
              size={16}
              className="shrink-0 text-[#0B57D0]"
            />
            <span>Share</span>
          </button>

          {/* Split expense */}
          <button
            type="button"
            onClick={() => setSplitOpen(true)}
            style={buttonStyle}
            className={buttonClass}
          >
            <UserPlus
              size={16}
              className="shrink-0 text-[#0B57D0]"
            />
            <span className="truncate">Split expense</span>
          </button>

        </div>
      </div>

      {/* Split expense modal */}
      {splitOpen ? (
        <div className="fixed inset-0 z-[110] flex items-end justify-center">

          <button
            type="button"
            aria-label="Close split expense"
            onClick={() => setSplitOpen(false)}
            className="absolute inset-0 bg-black/40"
          />

          <div className="relative w-full max-w-[430px] rounded-t-[28px] bg-white px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">

            <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DADCE0]" />

            <h3 className="text-[18px] font-medium text-[#1F1F1F]">
              Split expense
            </h3>

            <p className="mt-1 text-[13px] text-[#5F6368]">
              Demo only – no requests are sent
            </p>

            <div className="mt-4 flex items-center justify-between rounded-[16px] bg-[#F1F4FB] px-4 py-3">
              <span className="text-[15px] text-[#5F6368]">
                Total
              </span>

              <span className="text-[18px] font-medium text-[#1F1F1F]">
                {inr(transaction.amount)}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between">
              <span className="text-[15px] text-[#1F1F1F]">
                Split between
              </span>

              <div className="flex items-center gap-3">

                <button
                  type="button"
                  aria-label="Fewer people"
                  onClick={() =>
                    setPeople((value) => Math.max(2, value - 1))
                  }
                  className="press grid h-9 w-9 place-items-center rounded-full border border-[#C4C7C5] text-[18px] text-[#0B57D0]"
                >
                  −
                </button>

                <span className="w-8 text-center text-[16px] text-[#1F1F1F]">
                  {people}
                </span>

                <button
                  type="button"
                  aria-label="More people"
                  onClick={() =>
                    setPeople((value) => Math.min(20, value + 1))
                  }
                  className="press grid h-9 w-9 place-items-center rounded-full border border-[#C4C7C5] text-[18px] text-[#0B57D0]"
                >
                  +
                </button>

              </div>
            </div>

            <div className="mt-4 flex items-center justify-between rounded-[16px] bg-[#F1F4FB] px-4 py-3">

              <span className="text-[15px] text-[#5F6368]">
                Equal split per person
              </span>

              <span className="text-[17px] font-medium text-[#0B57D0]">
                {inr(Math.round(perPerson * 100) / 100)}
              </span>

            </div>

            <button
              type="button"
              onClick={() => setSplitOpen(false)}
              className="press mt-5 h-[52px] w-full rounded-[14px] bg-[#0B57D0] text-[16px] font-medium text-white"
            >
              Close
            </button>

          </div>
        </div>
      ) : null}
    </>
  );
}
