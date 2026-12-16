
import { ChevronDown, ChevronUp } from "lucide-react";
import { fontStack } from "@/lib/demo/fonts";
import {
  demoTxnIdFor,
  extraRowsFor,
  referenceIdFor,
} from "@/lib/demo/receipt";

export default function ReceiptDetails({
  transaction,
  contact,
  receipt,
  expanded,
  onToggle,
}) {
  const textStyle = {
    fontSize: receipt.cardText.size,
    fontFamily: fontStack(receipt.cardText.font),
  };

  const subStyle = {
    fontSize: Math.max(11, receipt.cardText.size - 1),
    fontFamily: fontStack(receipt.cardText.font),
  };

  const rows = extraRowsFor(transaction, receipt);

  return (
    <div className="relative mt-6 w-full rounded-none border border-[#DADCE0]">
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center gap-3 px-4 py-4 text-left"
        aria-expanded={expanded}
      >
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-[#DADCE0] text-[15px] font-bold text-[#0B57D0]">
          D
        </span>

        <span className="flex-1 text-[#1F1F1F]" style={textStyle}>
          Demo Bank ••••{transaction.bankLast4 || "2020"}
        </span>

        {expanded ? (
          <ChevronUp size={20} className="text-[#5F6368]" />
        ) : (
          <ChevronDown size={20} className="text-[#5F6368]" />
        )}
      </button>

      {expanded && (
        <div className="space-y-4 border-t border-[#F1F3F4] px-4 py-4">
          <Field
            label="Demo Transaction ID"
            value={demoTxnIdFor(transaction)}
            textStyle={textStyle}
            subStyle={subStyle}
          />

          <Field
            label="To: Demo Bank"
            value={`${contact.name} • demo recipient`}
            textStyle={textStyle}
            subStyle={subStyle}
          />

          <Field
            label="From: Demo Bank"
            value="Demo account • sample sender"
            textStyle={textStyle}
            subStyle={subStyle}
          />

          <Field
            label="Demo Payment Reference ID"
            value={referenceIdFor(transaction)}
            textStyle={textStyle}
            subStyle={subStyle}
          />

          {transaction.note && (
            <Field
              label="Note"
              value={transaction.note}
              textStyle={textStyle}
              subStyle={subStyle}
            />
          )}

          {rows.map((row, index) => (
            <Field
              key={row.id || index}
              label={row.label || "Detail"}
              value={row.value}
              textStyle={textStyle}
              subStyle={subStyle}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ label, value, textStyle, subStyle }) {
  return (
    <div>
      <p className="text-[#1F1F1F]" style={textStyle}>
        {label}
      </p>

      <p className="break-words text-[#5F6368]" style={subStyle}>
        {value}
      </p>
    </div>
  );
}
