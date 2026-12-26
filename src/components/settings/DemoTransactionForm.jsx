import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ImageUp, Plus, Trash2 } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { DEMO_TODAY } from "@/lib/demo/data";
import { parseISO } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";
import { fileToPngDataUrl } from "@/lib/demo/image";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const TYPES = [
  { id: "person", label: "Person" },
  { id: "shop", label: "Shop" },
  { id: "bill", label: "Bill payment" },
  { id: "recharge", label: "Recharge" },
];

const pad = (value) => String(value).padStart(2, "0");

function initialForm(transaction, contacts) {
  if (!transaction) {
    return {
      name: "",
      amount: "",
      direction: "out",
      type: "person",
      day: "9",
      month: String(DEMO_TODAY.m),
      year: String(DEMO_TODAY.y),
      time: "12:00",
      note: "",
      color: "#3F51B5",
      extraRows: [],
      receiptImage: "",
    };
  }
  const contact = contacts.find((item) => item.id === transaction.contactId);
  const date = parseISO(transaction.dateISO);
  return {
    name: contact?.name || "",
    amount: String(transaction.amount),
    direction: transaction.direction || "out",
    type: transaction.type || "person",
    day: String(date.day),
    month: String(date.m),
    year: String(date.y),
    time: `${pad(date.hh)}:${pad(date.mm)}`,
    note: transaction.note || "",
    color: contact?.color || "#3F51B5",
    extraRows: Array.isArray(transaction.extraRows) ? transaction.extraRows : [],
    receiptImage: transaction.receiptImage || "",
  };
}

export default function DemoTransactionForm({ transaction = null, onDone }) {
  const { contacts, addContact, addTransaction, updateTransaction } = useDemo();
  const { layout } = useCustomize();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => initialForm(transaction, contacts));
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const rows = form.extraRows || [];

  // Each transaction owns its own receipt artwork. It is stored on the
  // transaction record, never on the contact/global receipt settings.
  const uploadTransactionReceipt = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      demoToast("Choose a receipt image smaller than 2 MB");
      return;
    }

    try {
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const source = await file.text();
        if (!/<svg[\s>]/i.test(source) || /<script\b|<foreignObject\b|javascript:|\son[a-z]+\s*=/i.test(source)) {
          throw new Error("This SVG contains unsupported or unsafe content");
        }
        const cleaned = source
          .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
          .replace(/<foreignObject\b[^>]*>[\s\S]*?<\/foreignObject\s*>/gi, "")
          .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
          .replace(/(?:href|xlink:href)\s*=\s*("|')(?!#)[\s\S]*?\1/gi, "");
        set({ receiptImage: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}` });
      } else if (["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        set({ receiptImage: await fileToPngDataUrl(file, 1200) });
      } else {
        throw new Error("Choose SVG, PNG, JPG or WEBP");
      }
    } catch (error) {
      demoToast(error.message || "Could not upload this receipt image");
    }
  };
  const addRow = () => {
    if (rows.length >= 6) return;
    set({ extraRows: [...rows, { id: `r${Date.now().toString(36)}`, label: "", value: "" }] });
  };
  const updateRow = (id, patch) =>
    set({ extraRows: rows.map((row) => (row.id === id ? { ...row, ...patch } : row)) });
  const removeRow = (id) => set({ extraRows: rows.filter((row) => row.id !== id) });

  const openReceipt = (id) =>
    navigate({ to: "/receipt/$id", params: { id } });

  const receiptToast = (id) =>
    toast.success("Receipt generated", {
      action: { label: "View receipt", onClick: () => openReceipt(id) },
    });

  const save = () => {
    const name = form.name.trim();
    const amount = Number(form.amount);
    const day = Number(form.day);
    const month = Number(form.month);
    const year = Number(form.year);

    if (!name) {
      demoToast("Add a name");
      return;
    }
    if (!amount || amount <= 0) {
      demoToast("Enter a valid amount");
      return;
    }
    if (!(day >= 1 && day <= 31) || !(month >= 1 && month <= 12) || !(year >= 2000 && year <= 2100)) {
      demoToast("Check the date");
      return;
    }

    const existing = contacts.find((contact) => contact.name.toLowerCase() === name.toLowerCase());
    const contactId = existing?.id || `c${Date.now().toString(36)}`;
    if (!existing) {
      addContact({ id: contactId, name, phone: "+91 00000 00000", color: form.color });
    }

    const payload = {
      contactId,
      amount,
      direction: form.direction,
      dateISO: `${year}-${pad(month)}-${pad(day)}T${form.time || "12:00"}:00+05:30`,
      type: form.type,
      title:
        form.direction === "in" ? "Received" : form.type === "bill" ? "Bill payment" : "Paid",
      note: form.note,
      extraRows: rows.filter((row) => row.label.trim() || row.value.trim()),
      receiptImage: form.receiptImage || "",
    };

    if (transaction) {
      updateTransaction(transaction.id, payload);
      onDone();
      receiptToast(transaction.id);
    } else {
      const result = addTransaction(payload, { applyToBalance: layout.applyToBalance });
      if (!result.ok) {
        demoToast(result.reason || "Could not save this transaction");
        return;
      }
      onDone();
      receiptToast(result.transaction.id);
    }
  };

  return (
    <div className="mt-3 rounded-[18px] border border-[#E0E3E7] p-4">
      <p className="text-[16px] font-medium text-[#1F1F1F]">
        {transaction ? "Edit transaction" : "Add transaction"}
      </p>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Name</span>
        <input
          value={form.name}
          maxLength={40}
          onChange={(event) => set({ name: event.target.value })}
          placeholder="xyz"
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Amount ₹</span>
        <input
          value={form.amount}
          inputMode="decimal"
          onChange={(event) => set({ amount: event.target.value.replace(/[^\d.]/g, "") })}
          placeholder="100"
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <div className="mt-3 flex gap-2">
        {[
          { id: "out", label: "Paid" },
          { id: "in", label: "Received" },
        ].map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => set({ direction: option.id })}
            className={`press h-10 flex-1 rounded-[12px] border text-[14px] ${
              form.direction === option.id
                ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]"
                : "border-[#C4C7C5] text-[#1F1F1F]"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <span className="text-[12px] text-[#5F6368]">Type (optional)</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {TYPES.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => set({ type: option.id })}
              className={`press rounded-[12px] border px-3 py-1.5 text-[13px] ${
                form.type === option.id
                  ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]"
                  : "border-[#C4C7C5] text-[#1F1F1F]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <label className="w-16">
          <span className="text-[12px] text-[#5F6368]">Day</span>
          <input
            value={form.day}
            inputMode="numeric"
            onChange={(event) => set({ day: event.target.value.replace(/[^\d]/g, "") })}
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-2 text-[15px] outline-none focus:border-[#0B57D0]"
          />
        </label>
        <label className="min-w-0 flex-1">
          <span className="text-[12px] text-[#5F6368]">Month</span>
          <select
            value={form.month}
            onChange={(event) => set({ month: event.target.value })}
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-2 text-[14px] outline-none focus:border-[#0B57D0]"
          >
            {MONTHS.map((month, index) => (
              <option key={month} value={String(index + 1)}>
                {month}
              </option>
            ))}
          </select>
        </label>
        <label className="w-20">
          <span className="text-[12px] text-[#5F6368]">Year</span>
          <input
            value={form.year}
            inputMode="numeric"
            onChange={(event) => set({ year: event.target.value.replace(/[^\d]/g, "") })}
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-2 text-[15px] outline-none focus:border-[#0B57D0]"
          />
        </label>
      </div>

      <div className="mt-3 flex gap-2">
        <label className="flex-1">
          <span className="text-[12px] text-[#5F6368]">Time</span>
          <input
            type="time"
            value={form.time}
            onChange={(event) => set({ time: event.target.value })}
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
          />
        </label>
        <label>
          <span className="text-[12px] text-[#5F6368]">Avatar colour</span>
          <input
            type="color"
            value={form.color}
            onChange={(event) => set({ color: event.target.value })}
            aria-label="Avatar colour"
            className="mt-1 block h-11 w-14 rounded-[12px] border border-[#C4C7C5] bg-white"
          />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Note (optional)</span>
        <input
          value={form.note}
          maxLength={60}
          onChange={(event) => set({ note: event.target.value })}
          placeholder="Dinner, rent…"
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <div className="mt-4 rounded-[14px] border border-[#DADCE0] p-3">
        <p className="text-[13px] font-medium text-[#202124]">This transaction's receipt image</p>
        <p className="mt-1 text-[12px] text-[#5F6368]">Upload a separate SVG or image for this transaction only. Other transactions will keep their own designs.</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-3 text-[13px] text-[#1F1F1F]">
            <ImageUp size={15} className="text-[#0B57D0]" />
            {form.receiptImage ? "Change image / SVG" : "Upload image / SVG"}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" onChange={uploadTransactionReceipt} className="hidden" />
          </label>
          {form.receiptImage ? (
            <button type="button" onClick={() => set({ receiptImage: "" })} className="press h-10 rounded-full border border-[#C4C7C5] px-3 text-[13px] text-[#B3261E]">Remove</button>
          ) : null}
        </div>
        {form.receiptImage ? <p className="mt-2 text-[11px] text-[#137333]">A custom design is attached to this transaction. The receipt will still show DEMO.</p> : null}
      </div>

      <div className="mt-3">
        <span className="text-[12px] text-[#5F6368]">Extra receipt rows (optional)</span>
        {rows.map((row, index) => (
          <div key={row.id} className="mt-1.5 flex items-center gap-1.5">
            <input
              value={row.label}
              maxLength={30}
              placeholder="Label"
              aria-label={`Extra row ${index + 1} label`}
              onChange={(event) => updateRow(row.id, { label: event.target.value })}
              className="h-10 w-[40%] rounded-[10px] bg-[#F4F7FC] px-2 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
            />
            <input
              value={row.value}
              maxLength={40}
              placeholder="Value"
              aria-label={`Extra row ${index + 1} value`}
              onChange={(event) => updateRow(row.id, { value: event.target.value })}
              className="h-10 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-2 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
            />
            <button
              type="button"
              aria-label={`Delete extra row ${index + 1}`}
              onClick={() => removeRow(row.id)}
              className="press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"
            >
              <Trash2 size={13} className="text-[#C5221F]" />
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={rows.length >= 6}
          onClick={addRow}
          className="press mt-2 flex items-center gap-1.5 rounded-[10px] border border-[#C4C7C5] px-3 py-1.5 text-[13px] text-[#1F1F1F] disabled:opacity-40"
        >
          <Plus size={14} className="text-[#0B57D0]" /> Add row
        </button>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={onDone}
          className="press h-11 flex-1 rounded-[12px] border border-[#C4C7C5] text-[14px] text-[#1F1F1F]"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          className="press h-11 flex-[2] rounded-[12px] bg-[#0B57D0] text-[15px] font-medium text-white"
        >
          Save transaction
        </button>
      </div>
    </div>
  );
}
