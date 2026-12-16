import { CheckCircle2 } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import { fontStack } from "@/lib/demo/fonts";
import { dateTimeLabel, inr } from "@/lib/demo/format";
import { hasDemoWord } from "@/lib/demo/receipt";

// Avatar, heading, amount, status and date. Every value comes from the
// "Receipt style" settings.
export default function ReceiptHeader({ transaction, contact, receipt }) {
  const isIn = transaction.direction === "in";
  const headingText = `${receipt.heading.text || "To"} ${contact.name}`;
  const statusText = hasDemoWord(receipt.status.text) ? receipt.status.text : "Completed ()";

  return (
    <div className="relative flex flex-col items-center">
      <Avatar contact={contact} size={receipt.avatar} letterSize={receipt.avatarLetter} />

      <p
        className="mt-3 max-w-full truncate text-center"
        style={{
          fontSize: receipt.heading.size,
          fontFamily: fontStack(receipt.heading.font),
          fontWeight: receipt.heading.weight,
          color: receipt.heading.color,
        }}
      >
        {headingText}
      </p>

      <p
        className="mt-1 leading-none"
        style={{
          fontSize: receipt.amount.size,
          fontFamily: fontStack(receipt.amount.font),
          fontWeight: receipt.amount.weight,
          color: receipt.amount.color,
        }}
      >
        {inr(transaction.amount)}
      </p>

      <p
        className="mt-3 flex items-center gap-1.5"
        style={{
          fontSize: receipt.status.size,
          fontFamily: fontStack(receipt.status.font),
          fontWeight: receipt.status.weight,
          color: receipt.status.color,
        }}
      >
        <CheckCircle2 size={Math.max(14, receipt.status.size + 2)} className="text-[#137333]" />
        {statusText}
      </p>

      <div className="mt-3 h-px w-32 bg-[#DADCE0]" />

      <p
        className="mt-3 text-center"
        style={{
          fontSize: receipt.date.size,
          fontFamily: fontStack(receipt.date.font),
          fontWeight: receipt.date.weight,
          color: receipt.date.color,
        }}
      >
        {isIn ? "Received" : ""}
        {dateTimeLabel(transaction.dateISO)}
      </p>
    </div>
  );
}
