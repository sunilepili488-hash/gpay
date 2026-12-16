import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Plus, Trash2, ImageUp, X, Image as ImageIcon } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { DEMO_TODAY } from "@/lib/demo/data";
import { parseISO } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const TYPES = [
  { id: "person", label: "Person" },
  { id: "shop", label: "Shop" },
  { id: "bill", label: "Bill payment" },
  { id: "recharge", label: "Recharge" },
];

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;
const pad = (value) => String(value).padStart(2, "0");

function sanitizeSvg(svgText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, "image/svg+xml");
  const svg = doc.documentElement;

  if (doc.querySelector("parsererror") || svg.tagName.toLowerCase() !== "svg") {
    throw new Error("Invalid SVG file");
  }

  doc.querySelectorAll("script, foreignObject, iframe, object, embed").forEach((node) => node.remove());
  doc.querySelectorAll("*").forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();
      if (name.startsWith("on") || ((name === "href" || name.endsWith(":href")) && !value.startsWith("#") && !value.startsWith("data:image/"))) {
        node.removeAttribute(attribute.name);
      }
    });
  });

  return new XMLSerializer().serializeToString(doc);
}

function initialForm(transaction, contacts) {
  if (!transaction) {
    return {
      name: "", amount: "", direction: "out", type: "person",
      day: "9", month: String(DEMO_TODAY.m), year: String(DEMO_TODAY.y),
      time: "12:00", note: "", color: "#3F51B5", extraRows: [], receiptImage: "",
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
  const [imageBusy, setImageBusy] = useState(false);
  const fileInputRef = useRef(null);
  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const rows = form.extraRows || [];
  const addRow = () => {
    if (rows.length >= 6) return;
    set({ extraRows: [...rows, { id: `r${Date.now().toString(36)}`, label: "", value: "" }] });
  };
  const updateRow = (id, patch) =>
    set({ extraRows: rows.map((row) => (row.id === id ? { ...row, ...patch } : row)) });
  const removeRow = (id) => set({ extraRows: rows.filter((row) => row.id !== id) });

  const handleReceiptImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
    const isRaster = ["image/png", "image/jpeg", "image/webp"].includes(file.type);

    if (!isSvg && !isRaster) {
      demoToast("Choose PNG, JPG, WEBP or SVG");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      demoToast("Image must be smaller than 2 MB");
      return;
    }

    setImageBusy(true);
    const reader = new FileReader();
    reader.onload = () => {
      try {
        if (typeof reader.result !== "string") throw new Error("Could not read image");
        let imageData = reader.result;
        if (isSvg) {
          const safeSvg = sanitizeSvg(reader.result);
          imageData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(safeSvg)}`;
        }
        set({ receiptImage: imageData });
        demoToast("Demo receipt image added to this transaction");
      } catch (error) {
        demoToast(error.message || "Could not process image");
      } finally {
        setImageBusy(false);
      }
    };
    reader.onerror = () => {
      setImageBusy(false);
      demoToast("Could not read image");
    };
    if (isSvg) reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const openReceipt = (id) => navigate({ to: "/receipt/$id", params: { id } });
  const receiptToast = (id) => toast.success("Demo receipt generated", {
    action: { label: "View receipt", onClick: () => openReceipt(id) },
  });

  const save = () => {
    const name = form.name.trim();
    const amount = Number(form.amount);
    const day = Number(form.day);
    const month = Number(form.month);
    const year = Number(form.year);

    if (!name) return demoToast("Add a name");
    if (!amount || amount <= 0) return demoToast("Enter a valid amount");
    if (!(day >= 1 && day <= 31) || !(month >= 1 && month <= 12) || !(year >= 2000 && year <= 2100)) {
      return demoToast("Check the date");
    }

    const existing = contacts.find((contact) => contact.name.toLowerCase() === name.toLowerCase());
    const contactId = existing?.id || `c${Date.now().toString(36)}`;
    if (!existing) addContact({ id: contactId, name, phone: "+91 00000 00000", color: form.color });

    const payload = {
      contactId,
      amount,
      direction: form.direction,
      dateISO: `${year}-${pad(month)}-${pad(day)}T${form.time || "12:00"}:00+05:30`,
      type: form.type,
      title: form.direction === "in" ? "Received" : form.type === "bill" ? "Bill payment" : "Paid",
      note: form.note,
      extraRows: rows.filter((row) => row.label.trim() || row.value.trim()),
      receiptImage: form.receiptImage || null,
    };

    if (transaction) {
      updateTransaction(transaction.id, payload);
      onDone();
      receiptToast(transaction.id);
    } else {
      const result = addTransaction(payload, { applyToBalance: layout.applyToBalance });
      if (!result.ok) {
        demoToast(result.reason || "Could not save this demo transaction");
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
        <input value={form.name} maxLength={40} onChange={(event) => set({ name: event.target.value })} placeholder="xyz" className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]" />
      </label>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Amount ₹</span>
        <input value={form.amount} inputMode="decimal" onChange={(event) => set({ amount: event.target.value.replace(/[^\d.]/g, "") })} placeholder="100" className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]" />
      </label>

      <div className="mt-3 flex gap-2">
        {[{ id: "out", label: "Paid" }, { id: "in", label: "Received" }].map((option) => (
          <button key={option.id} type="button" onClick={() => set({ direction: option.id })} className={`press h-10 flex-1 rounded-[12px] border text-[14px] ${form.direction === option.id ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]" : "border-[#C4C7C5] text-[#1F1F1F]"}`}>
            {option.label}
          </button>
        ))}
      </div>

      <div className="mt-3">
        <span className="text-[12px] text-[#5F6368]">Type (optional)</span>
        <div className="mt-1 flex flex-wrap gap-2">
          {TYPES.map((option) => (
            <button key={option.id} type="button" onClick={() => set({ type: option.id })} className={`press rounded-[12px] border px-3 py-1.5 text-[13px] ${form.type === option.id ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]" : "border-[#C4C7C5] text-[#1F1F1F]"}`}>
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <label className="w-16">
          <span className="text-[12px] text-[#5F6368]">Day</span>
          <input value={form.day} inputMode="numeric" onChange={(event) => set({ day: event.target.value.replace(/[^\d]/g, "") })} className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-2 text-[15px] outline-none focus:border-[#0B57D0]" />
        </label>
        <label className="min-w-0 flex-1">
          <span className="text-[12px] text-[#5F6368]">Month</span>
          <select value={form.month} onChange={(event) => set({ month: event.target.value })} className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-2 text-[14px] outline-none focus:border-[#0B57D0]">
            {MONTHS.map((month, index) => <option key={month} value={String(index + 1)}>{month}</option>)}
          </select>
        </label>
        <label className="w-20">
          <span className="text-[12px] text-[#5F6368]">Year</span>
          <input value={form.year} inputMode="numeric" onChange={(event) => set({ year: event.target.value.replace(/[^\d]/g, "") })} className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-2 text-[15px] outline-none focus:border-[#0B57D0]" />
        </label>
      </div>

      <div className="mt-3 flex gap-2">
        <label className="flex-1">
          <span className="text-[12px] text-[#5F6368]">Time</span>
          <input type="time" value={form.time} onChange={(event) => set({ time: event.target.value })} className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]" />
        </label>
        <label>
          <span className="text-[12px] text-[#5F6368]">Avatar colour</span>
          <input type="color" value={form.color} onChange={(event) => set({ color: event.target.value })} aria-label="Avatar colour" className="mt-1 block h-11 w-14 rounded-[12px] border border-[#C4C7C5] bg-white" />
        </label>
      </div>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Note (optional)</span>
        <input value={form.note} maxLength={60} onChange={(event) => set({ note: event.target.value })} placeholder="Demo note..." className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]" />
      </label>

      {/* Per-transaction demo receipt image */}
      <div className="mt-4 rounded-[14px] border border-[#DADCE0] p-3">
        <p className="text-[13px] font-semibold text-[#202124]">Demo receipt image (optional)</p>
        <p className="mt-1 text-[11px] leading-relaxed text-[#5F6368]">Choose a separate PNG, JPG, WEBP or SVG design for this transaction. A visible DEMO label is retained on the receipt.</p>

        <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" onChange={handleReceiptImage} className="hidden" />

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" disabled={imageBusy} onClick={() => fileInputRef.current?.click()} className="press flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#E8F0FE] px-3 text-[13px] font-semibold text-[#0B57D0] disabled:opacity-50">
            <ImageUp size={16} />
            {imageBusy ? "Loading image..." : form.receiptImage ? "Replace image / SVG" : "Set image / SVG"}
          </button>
          {form.receiptImage ? (
            <button type="button" onClick={() => set({ receiptImage: "" })} className="press flex h-10 items-center gap-1 rounded-[10px] border border-[#DADCE0] px-3 text-[12px] font-medium text-[#B3261E]">
              <X size={15} /> Remove
            </button>
          ) : null}
        </div>

        {form.receiptImage ? (
          <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#F8F9FA] p-2">
            <img src={form.receiptImage} alt="Demo receipt preview" className="h-20 w-20 rounded-md border border-[#DADCE0] bg-white object-contain" />
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[12px] font-medium text-[#137333]"><ImageIcon size={14} /> Image selected</p>
              <p className="mt-1 text-[11px] text-[#5F6368]">This image will be saved only with this transaction when you press Save transaction.</p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="mt-3">
        <span className="text-[12px] text-[#5F6368]">Extra receipt rows (optional)</span>
        {rows.map((row, index) => (
          <div key={row.id} className="mt-1.5 flex items-center gap-1.5">
            <input value={row.label} maxLength={30} placeholder="Label" aria-label={`Extra row ${index + 1} label`} onChange={(event) => updateRow(row.id, { label: event.target.value })} className="h-10 w-[40%] rounded-[10px] bg-[#F4F7FC] px-2 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40" />
            <input value={row.value} maxLength={40} placeholder="Value" aria-label={`Extra row ${index + 1} value`} onChange={(event) => updateRow(row.id, { value: event.target.value })} className="h-10 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-2 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40" />
            <button type="button" aria-label={`Delete extra row ${index + 1}`} onClick={() => removeRow(row.id)} className="press grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#C4C7C5]"><Trash2 size={13} className="text-[#C5221F]" /></button>
          </div>
        ))}
        <button type="button" disabled={rows.length >= 6} onClick={addRow} className="press mt-2 flex items-center gap-1.5 rounded-[10px] border border-[#C4C7C5] px-3 py-1.5 text-[13px] text-[#1F1F1F] disabled:opacity-40"><Plus size={14} className="text-[#0B57D0]" /> Add row</button>
      </div>

      <div className="mt-4 flex gap-2">
        <button type="button" onClick={onDone} className="press h-11 flex-1 rounded-[12px] border border-[#C4C7C5] text-[14px] text-[#1F1F1F]">Cancel</button>
        <button type="button" onClick={save} disabled={imageBusy} className="press h-11 flex-[2] rounded-[12px] bg-[#0B57D0] text-[15px] font-medium text-white disabled:opacity-50">Save transaction</button>
      </div>
    </div>
  );
}
