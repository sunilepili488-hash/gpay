import { useNavigate } from "@tanstack/react-router";
import { Eye, Pencil, Trash2 } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import { dateTimeLabel, inr } from "@/lib/demo/format";

export default function DemoTransactionList({
  transactions,
  contacts,
  onEdit,
  onDelete,
  selected,
  onToggleSelect,
}) {
  const navigate = useNavigate();
  const selectable = Boolean(onToggleSelect);

  if (!transactions.length) {
    return <p className="mt-4 text-[14px] text-[#5F6368]">No  transactions yet.</p>;
  }

  return (
    <div className="mt-2">
      {transactions.map((transaction) => {
        const contact =
          contacts.find((item) => item.id === transaction.contactId) || {
            name: "contact",
            color: "#5F6368",
          };
        return (
          <div key={transaction.id} className="flex items-center gap-2 border-b border-[#F1F3F4] py-3">
            {selectable ? (
              <input
                type="checkbox"
                aria-label={`Select transaction with ${contact.name}`}
                checked={selected?.has(transaction.id) || false}
                onChange={() => onToggleSelect(transaction.id)}
                className="h-4 w-4 shrink-0 accent-[#0B57D0]"
              />
            ) : null}
            <Avatar contact={contact} size={36} letterSize={16} />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5">
                <span className="truncate text-[14px] text-[#1F1F1F]">{contact.name}</span>
                {transaction.custom ? (
                  <span className="shrink-0 rounded-full bg-[#E8F0FE] px-1.5 py-[1px] text-[10px] font-medium text-[#0B57D0]">
                    Custom
                  </span>
                ) : null}
              </span>
              <span className="block truncate text-[12px] text-[#5F6368]">
                {dateTimeLabel(transaction.dateISO)}
              </span>
            </span>
            <span
              className={`shrink-0 text-[14px] ${
                transaction.direction === "in" ? "text-[#137333]" : "text-[#1F1F1F]"
              }`}
            >
              {transaction.direction === "in" ? `+ ${inr(transaction.amount)}` : inr(transaction.amount)}
            </span>
            <button
              type="button"
              aria-label={`View receipt for ${contact.name}`}
              onClick={() => navigate({ to: "/receipt/$id", params: { id: transaction.id } })}
              className="press grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"
            >
              <Eye size={14} className="text-[#0B57D0]" />
            </button>
            <button
              type="button"
              aria-label={`Edit ${contact.name}`}
              onClick={() => onEdit(transaction)}
              className="press grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"
            >
              <Pencil size={14} className="text-[#0B57D0]" />
            </button>
            <button
              type="button"
              aria-label={`Delete ${contact.name}`}
              onClick={() => onDelete(transaction)}
              className="press grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"
            >
              <Trash2 size={14} className="text-[#C5221F]" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
