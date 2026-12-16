import { ChevronDown } from "lucide-react";

export const DEFAULT_FILTERS = {
  status: "all",
  method: "all",
  date: "all",
  month: "",
  min: "",
  max: "",
  type: "all",
};

export const STATUS_LABELS = { all: "All", paid: "Paid", received: "Received" };
export const TYPE_LABELS = {
  all: "All",
  paid: "Paid",
  received: "Received",
  bill: "Bill payment",
  recharge: "Recharge",
  shopping: "Shopping",
};
export const DATE_LABELS = {
  all: "All time",
  this: "This month",
  last: "Last month",
  custom: "Custom month",
};
export const METHOD_OPTIONS = ["All methods", "Bank account", "Lite"];

const STATUS_OPTIONS = ["all", "paid", "received"];
const TYPE_OPTIONS = ["all", "paid", "received", "bill", "recharge", "shopping"];
const DATE_OPTIONS = ["all", "this", "last", "custom"];

export function FilterChips({ filters, onOpen }) {
  const amountLabel =
    filters.min || filters.max
      ? `₹${filters.min || 0}–${filters.max || "any"}`
      : "";

  const chips = [
    { key: "status", label: "Status", value: filters.status === "all" ? "" : STATUS_LABELS[filters.status] },
    { key: "method", label: "Payment method", value: filters.method === "all" ? "" : filters.method },
    { key: "date", label: "Date", value: filters.date === "all" ? "" : DATE_LABELS[filters.date] },
    { key: "amount", label: "Amount", value: amountLabel },
    { key: "type", label: "Payment type", value: filters.type === "all" ? "" : TYPE_LABELS[filters.type] },
  ];

  return (
    <div className="no-scrollbar mt-3 flex gap-2 overflow-x-auto px-4">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={() => onOpen(chip.key)}
          className={`press flex shrink-0 items-center gap-1 rounded-[14px] border bg-white px-3.5 py-2 text-[14px] ${
            chip.value
              ? "border-[#0B57D0] text-[#0B57D0]"
              : "border-[#C4C7C5] text-[#1F1F1F]"
          }`}
        >
          {chip.value ? `${chip.label}: ${chip.value}` : chip.label}
          <ChevronDown size={16} className={chip.value ? "text-[#0B57D0]" : "text-[#5F6368]"} />
        </button>
      ))}
    </div>
  );
}

function Option({ label, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="press flex w-full items-center justify-between border-b border-[#F1F3F4] py-3 text-left text-[16px] text-[#1F1F1F] last:border-b-0"
    >
      {label}
      {selected ? <span className="text-[#0B57D0]">✓</span> : null}
    </button>
  );
}

export function FilterSheet({ sheet, filters, onChange, onClose }) {
  if (!sheet) return null;

  const set = (patch) => onChange({ ...filters, ...patch });
  const titles = {
    status: "Status",
    method: "Payment method",
    date: "Date",
    amount: "Amount",
    type: "Payment type",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <button type="button" aria-label="Close filters" onClick={onClose} className="absolute inset-0 bg-black/40" />
      <div className="relative w-full max-w-[430px] rounded-t-[28px] bg-white px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DADCE0]" />
        <h3 className="mb-2 text-[18px] font-medium text-[#1F1F1F]">{titles[sheet]}</h3>

        {sheet === "status"
          ? STATUS_OPTIONS.map((option) => (
              <Option
                key={option}
                label={STATUS_LABELS[option]}
                selected={filters.status === option}
                onClick={() => {
                  set({ status: option });
                  onClose();
                }}
              />
            ))
          : null}

        {sheet === "type"
          ? TYPE_OPTIONS.map((option) => (
              <Option
                key={option}
                label={TYPE_LABELS[option]}
                selected={filters.type === option}
                onClick={() => {
                  set({ type: option });
                  onClose();
                }}
              />
            ))
          : null}

        {sheet === "date" ? (
          <>
            {DATE_OPTIONS.map((option) => (
              <Option
                key={option}
                label={DATE_LABELS[option]}
                selected={filters.date === option}
                onClick={() => set({ date: option })}
              />
            ))}
            {filters.date === "custom" ? (
              <input
                type="month"
                aria-label="Pick a month"
                value={filters.month}
                onChange={(event) => set({ month: event.target.value })}
                className="mt-3 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
              />
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="press mt-4 h-11 w-full rounded-[14px] bg-[#0B57D0] text-[15px] font-medium text-white"
            >
              Apply
            </button>
          </>
        ) : null}

        {sheet === "method"
          ? METHOD_OPTIONS.map((label) => (
              <Option
                key={label}
                label={label}
                selected={(filters.method === "all" ? "All methods" : filters.method) === label}
                onClick={() => {
                  set({ method: label === "All methods" ? "all" : label });
                  onClose();
                }}
              />
            ))
          : null}

        {sheet === "amount" ? (
          <>
            <div className="mt-2 flex items-center gap-3">
              <label className="flex-1">
                <span className="text-[13px] text-[#5F6368]">Min ₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={filters.min}
                  onChange={(event) => set({ min: event.target.value })}
                  placeholder="0"
                  className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
                />
              </label>
              <label className="flex-1">
                <span className="text-[13px] text-[#5F6368]">Max ₹</span>
                <input
                  type="number"
                  inputMode="decimal"
                  value={filters.max}
                  onChange={(event) => set({ max: event.target.value })}
                  placeholder="Any"
                  className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
                />
              </label>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => set({ min: "", max: "" })}
                className="press h-11 flex-1 rounded-[14px] border border-[#C4C7C5] text-[15px] text-[#1F1F1F]"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={onClose}
                className="press h-11 flex-[2] rounded-[14px] bg-[#0B57D0] text-[15px] font-medium text-white"
              >
                Apply
              </button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
