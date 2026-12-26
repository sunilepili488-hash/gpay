import { useNavigate } from "@tanstack/react-router";
import Avatar from "@/components/demo/Avatar";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";
import { dateLabel, inr } from "@/lib/demo/format";

export default function TransactionRow({ transaction, contact }) {
  const navigate = useNavigate();
  const { layout } = useCustomize();
  const t = layout.txList;
  const isIn = transaction.direction === "in";
  const rowGap = t.rowGap ?? 16;

  return (
    <div
      className="flex items-center gap-3"
      style={{
        paddingLeft: t.gap,
        paddingRight: t.gap,
        paddingTop: rowGap,
        paddingBottom: rowGap,
      }}
    >
      <button
        type="button"
        aria-label={`Open chat with ${contact.name}`}
        onClick={() => navigate({ to: "/person/$id", params: { id: contact.id } })}
        className="press shrink-0 rounded-full"
      >
        <Avatar contact={contact} size={t.avatar} letterSize={t.letter} />
      </button>

      <button
        type="button"
        onClick={() => navigate({ to: "/receipt/$id", params: { id: transaction.id } })}
        className="press flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <span className="min-w-0 flex-1">
          <span
            className="block truncate leading-tight text-[#1F1F1F]"
            style={{ fontSize: t.name, fontFamily: fontStack(t.nameFont) }}
          >
            {contact.name}
          </span>
          {transaction.title === "Bill payment" ? (
            <span className="mt-0.5 block text-[13px] text-[#5F6368]">Bill payment</span>
          ) : null}
          <span className="mt-0.5 block text-[#5F6368]" style={{ fontSize: t.date }}>
            {dateLabel(transaction.dateISO)}
          </span>
        </span>
        <span
          className={`shrink-0 ${isIn ? "text-[#137333]" : "text-[#1F1F1F]"}`}
          style={{ fontSize: t.amount, fontFamily: fontStack(t.amountFont) }}
        >
          {isIn ? `+ ${inr(transaction.amount)}` : inr(transaction.amount)}
        </span>
      </button>
    </div>
  );
}
