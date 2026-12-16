import { useNavigate } from "@tanstack/react-router";
import { Check, ChevronRight } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";
import { inr, shortDateLabel } from "@/lib/demo/format";

// Incoming payments sit on the left, outgoing on the right.
export default function PaymentCard({ transaction, contact }) {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const chat = layout.chat;
  const isIn = transaction.direction === "in";
  const firstName = contact.name.split(" ")[0];

  return (
    <div className={`flex w-full ${isIn ? "justify-start" : "justify-end"}`}>
      <button
        type="button"
        onClick={() => navigate({ to: "/receipt/$id", params: { id: transaction.id } })}
        className="press block text-left shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
        style={{
          width: `${chat.width}%`,
          padding: `${chat.padding}px ${chat.padding + 2}px`,
          borderRadius: chat.radius,
          backgroundColor: "#FFFFFF",
          fontFamily: fontStack(chat.textFont),
        }}
      >
        <span className="block leading-snug text-[#1F1F1F]" style={{ fontSize: chat.title }}>
          {isIn ? "Payment to you" : `Payment to ${firstName}`}
        </span>
        <span
          className="mt-2 block leading-none text-[#1F1F1F]"
          style={{ fontSize: chat.amount, fontFamily: fontStack(chat.amountFont), fontWeight: 400 }}
        >
          {inr(transaction.amount)}
        </span>
        <span className="mt-4 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[#1F1F1F]" style={{ fontSize: chat.status }}>
            <span
              className="grid shrink-0 place-items-center rounded-full bg-[#137333]"
              style={{ width: Math.round(chat.status * 1.05), height: Math.round(chat.status * 1.05) }}
            >
              <Check size={Math.round(chat.status * 0.62)} strokeWidth={3.4} className="text-white" />
            </span>
            Paid • {shortDateLabel(transaction.dateISO)}
          </span>
          <ChevronRight size={18} className="shrink-0 text-[#1F1F1F]" />
        </span>
      </button>
    </div>
  );
}
