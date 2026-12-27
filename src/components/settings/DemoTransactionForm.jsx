import { useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, Eye, ImageUp, Plus, Trash2 } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { DEMO_TODAY } from "@/lib/demo/data";
import { parseISO } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";
import { fileToPngDataUrl } from "@/lib/demo/image";
import {
  ReceiptSvg,
  getGlobalUpiLogo,
  getGlobalUpiSvgCode,
  setGlobalUpiLogo,
  svgCodeToDataUrl,
} from "@/components/receipt/EditableReceiptSvg";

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

const EMPTY_RECEIPT_DATA = {
  avatarText: "",
  avatarUrl: "",
  toTitle: "",
  phone: "",
  currency: "₹",
  customAmount: "",
  status: "",
  dateTime: "",
  bankHeader: "",
  bankLogoUrl: "",
  upiTxnLabel: "",
  upiTxnId: "",
  toAccountLabel: "",
  toUpiText: "",
  fromAccountLabel: "",
  fromUpiText: "",
  googleTxnLabel: "",
  googleTxnId: "",
  footerLine1: "",
  footerLine2: "",
  footerLogoUrl: "",
  topPadding: 20,
  avatarSize: 60,
  nameSize: 16,
  nameGap: 24,
  statusWeight: 500,
  priceSize: 52,
  textSize: 14.5,
  cardExtraHeight: 0,
};

const pad = (value) => String(value).padStart(2, "0");

function formatPreviewDate(day, month, year, timeStr) {
  const mIdx = Number(month) - 1;
  const monthShort = (MONTHS[mIdx] || "Nov").slice(0, 3);
  const [hhRaw = "12", mmRaw = "00"] = String(timeStr || "12:00").split(":");
  const hh = Number(hhRaw);
  const ampm = hh >= 12 ? "pm" : "am";
  const h12 = hh % 12 || 12;
  return `${day || 1} ${monthShort} ${year || DEMO_TODAY.y}, ${h12}:${pad(mmRaw)} ${ampm}`;
}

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
      color: "#5C6BC0",
      extraRows: [],
      receiptImage: "",
      receiptData: { ...EMPTY_RECEIPT_DATA },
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
    color: contact?.color || "#5C6BC0",
    extraRows: Array.isArray(transaction.extraRows) ? transaction.extraRows : [],
    receiptImage: transaction.receiptImage || "",
    receiptData: { ...EMPTY_RECEIPT_DATA, ...(transaction.receiptData || {}) },
  };
}

export default function DemoTransactionForm({ transaction = null, onDone }) {
  const { contacts, addContact, addTransaction, updateTransaction } = useDemo();
  const { layout, profile, appName } = useCustomize();
  const navigate = useNavigate();
  const [form, setForm] = useState(() => initialForm(transaction, contacts));
  const [showSvgEditor, setShowSvgEditor] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const [globalUpiLogo, setGlobalUpiLogoState] = useState(() => getGlobalUpiLogo());
  const [upiSvgInput, setUpiSvgInput] = useState(() => getGlobalUpiSvgCode());

  const set = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const setReceiptField = (key, value) =>
    setForm((prev) => ({
      ...prev,
      receiptData: { ...(prev.receiptData || EMPTY_RECEIPT_DATA), [key]: value },
    }));

  const rows = form.extraRows || [];
  const rd = form.receiptData || EMPTY_RECEIPT_DATA;

  const previewData = useMemo(() => {
    const isIn = form.direction === "in";
    const name = form.name.trim() || "Aryan Sagar";
    const appLabel = appName || "Google Pay";
    const contactUpi = `${name.toLowerCase().replace(/[^a-z0-9]/g, "") || "user"}@okicici`;
    const myUpi = profile?.upiId || "alexmercer@okicici";

    return {
      direction: form.direction || "out",
      avatarText: rd.avatarText || name.charAt(0).toUpperCase(),
      avatarBg: form.color || "#5C6BC0",
      avatarUrl: rd.avatarUrl || "",
      toTitle: rd.toTitle || `${isIn ? "From" : "To"} ${name}`,
      phone: rd.phone || "+91 ••••• •2300",
      currency: rd.currency || "₹",
      amount: rd.customAmount || form.amount || "1,000",
      status: rd.status || "Completed",
      dateTime: rd.dateTime || formatPreviewDate(form.day, form.month, form.year, form.time),
      bankHeader: rd.bankHeader || "State Bank of India 1819",
      bankLogoUrl: rd.bankLogoUrl || "",
      upiTxnLabel: rd.upiTxnLabel || "UPI reference number",
      upiTxnId: rd.upiTxnId || transaction?.referenceId || "348365893493",
      toAccountLabel: rd.toAccountLabel || (isIn ? `To: ${profile?.name || "Your Bank"} •••• 3212` : `To: ${name}`),
      toUpiText: rd.toUpiText || `${appLabel} • ${isIn ? myUpi : contactUpi}`,
      fromAccountLabel: rd.fromAccountLabel || (isIn ? `From: ${name}` : "From: ICICI Bank •••• 2090"),
      fromUpiText: rd.fromUpiText || `${appLabel} • ${isIn ? contactUpi : myUpi}`,
      googleTxnLabel: rd.googleTxnLabel || "Google transaction ID",
      googleTxnId: rd.googleTxnId || transaction?.demoTxnId || "CICAgUihmcn3Dg",
      footerLine1: rd.footerLine1 || "Payments may take up to 3 working days to be reflected",
      footerLine2: rd.footerLine2 || "in your account",
      footerLogoUrl: rd.footerLogoUrl || globalUpiLogo || "",
      topPadding: rd.topPadding ?? 20,
      avatarSize: rd.avatarSize ?? 60,
      nameSize: rd.nameSize ?? 16,
      nameGap: rd.nameGap ?? 24,
      statusWeight: rd.statusWeight ?? 500,
      priceSize: rd.priceSize ?? 52,
      textSize: rd.textSize ?? 14.5,
      cardExtraHeight: rd.cardExtraHeight ?? 0,
    };
  }, [form, rd, appName, profile, transaction, globalUpiLogo]);

  const uploadSvgAsset = (key) => async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await fileToPngDataUrl(file, 256);
      setReceiptField(key, dataUrl);
    } catch {
      demoToast("Could not upload image");
    }
  };

  const uploadGlobalUpiFile = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const raw = await file.text();
        const dataUrl = svgCodeToDataUrl(raw);
        setGlobalUpiLogo(dataUrl, raw);
        setGlobalUpiLogoState(dataUrl);
        setUpiSvgInput(raw);
        toast.success("Global UPI SVG saved for all receipts");
      } else {
        const dataUrl = await fileToPngDataUrl(file, 256);
        setGlobalUpiLogo(dataUrl, "");
        setGlobalUpiLogoState(dataUrl);
        setUpiSvgInput("");
        toast.success("Global UPI Logo saved for all receipts");
      }
    } catch (error) {
      demoToast(error.message || "Could not upload UPI logo");
    }
  };

  const applyGlobalUpiSvgCode = () => {
    try {
      const dataUrl = svgCodeToDataUrl(upiSvgInput);
      setGlobalUpiLogo(dataUrl, upiSvgInput.trim());
      setGlobalUpiLogoState(dataUrl);
      toast.success("Global UPI SVG code applied to all receipts");
    } catch (error) {
      demoToast(error.message || "Invalid SVG code");
    }
  };

  const clearGlobalUpiLogo = () => {
    setGlobalUpiLogo("", "");
    setGlobalUpiLogoState("");
    setUpiSvgInput("");
    toast.success("Global UPI Logo removed");
  };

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

  const openReceipt = (id) => navigate({ to: "/receipt/$id", params: { id } });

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
      addContact({
        id: contactId,
        name,
        phone: rd.phone?.trim() || "+91 ••••• •2300",
        color: form.color,
      });
    }

    const cleanReceiptData = {};
    Object.entries(rd).forEach(([key, val]) => {
      if (typeof val === "number") {
        cleanReceiptData[key] = val;
      } else if (typeof val === "string" && val.trim() !== "") {
        cleanReceiptData[key] = key.endsWith("Url") ? val : val.trim();
      }
    });
    if (form.color) {
      cleanReceiptData.avatarBg = form.color;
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
      receiptData: cleanReceiptData,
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
          maxLength={60}
          onChange={(event) => set({ name: event.target.value })}
          placeholder="Aryan Sagar"
          className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </label>

      <label className="mt-3 block">
        <span className="text-[12px] text-[#5F6368]">Amount ₹</span>
        <input
          value={form.amount}
          inputMode="decimal"
          onChange={(event) => set({ amount: event.target.value.replace(/[^\d.]/g, "") })}
          placeholder="1000"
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

      {/* Editable SVG Receipt Fields */}
      <div className="mt-4 rounded-[14px] border border-[#DADCE0] bg-[#FAFBFD] p-3">
        <button
          type="button"
          onClick={() => setShowSvgEditor((v) => !v)}
          className="flex w-full items-center justify-between text-left"
        >
          <div>
            <p className="text-[14px] font-medium text-[#1F1F1F]">Edit SVG Receipt Text, Fonts &amp; Sliders</p>
            <p className="text-[11px] text-[#5F6368]">
              Paste any custom font text in Price or Names. Leave empty to auto-fill.
            </p>
          </div>
          {showSvgEditor ? (
            <ChevronUp size={18} className="shrink-0 text-[#5F6368]" />
          ) : (
            <ChevronDown size={18} className="shrink-0 text-[#5F6368]" />
          )}
        </button>

        {showSvgEditor ? (
          <div className="mt-3 space-y-2.5 border-t border-[#E5E7EB] pt-3">
            {/* Custom Font Price Box */}
            <SmallField
              label="Enter Price (Paste any custom font, e.g. 𝟏,𝟎𝟎𝟎)"
              placeholder={form.amount || "1,000"}
              value={rd.customAmount}
              onChange={(v) => setReceiptField("customAmount", v)}
            />

            <div className="grid grid-cols-2 gap-2">
              <SmallField
                label="Recipient Title (custom font ok)"
                placeholder={`To ${form.name || "Aryan Sagar"}`}
                value={rd.toTitle}
                onChange={(v) => setReceiptField("toTitle", v)}
              />
              <SmallField
                label="Phone under Name"
                placeholder="+91 ••••• •2300"
                value={rd.phone}
                onChange={(v) => setReceiptField("phone", v)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <SmallField
                label="Status"
                placeholder="Completed"
                value={rd.status}
                onChange={(v) => setReceiptField("status", v)}
              />
              <SmallField
                label="Custom Date & Time"
                placeholder={previewData.dateTime}
                value={rd.dateTime}
                onChange={(v) => setReceiptField("dateTime", v)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <SmallField
                label="Bank Header"
                placeholder="State Bank of India 1819"
                value={rd.bankHeader}
                onChange={(v) => setReceiptField("bankHeader", v)}
              />
              <SmallField
                label="Avatar Letter"
                placeholder={previewData.avatarText}
                value={rd.avatarText}
                onChange={(v) => setReceiptField("avatarText", v.slice(0, 2))}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <SmallField
                label="UPI Txn Label"
                placeholder="UPI reference number"
                value={rd.upiTxnLabel}
                onChange={(v) => setReceiptField("upiTxnLabel", v)}
              />
              <SmallField
                label="UPI Txn ID"
                placeholder="348365893493"
                value={rd.upiTxnId}
                onChange={(v) => setReceiptField("upiTxnId", v)}
              />
            </div>

            <SmallField
              label="To Account (custom font ok)"
              placeholder="To: GOPAL MIC SHARMA"
              value={rd.toAccountLabel}
              onChange={(v) => setReceiptField("toAccountLabel", v)}
            />
            <SmallField
              label="To UPI Line"
              placeholder="1988@okhdfcbank on Google Pay"
              value={rd.toUpiText}
              onChange={(v) => setReceiptField("toUpiText", v)}
            />

            <SmallField
              label="From Account (custom font ok)"
              placeholder="From: ARYAN AMRITLAL SAGAR (Kotak Mahindra Bank)"
              value={rd.fromAccountLabel}
              onChange={(v) => setReceiptField("fromAccountLabel", v)}
            />
            <SmallField
              label="From UPI Line"
              placeholder="7899@okaxis on Google Pay"
              value={rd.fromUpiText}
              onChange={(v) => setReceiptField("fromUpiText", v)}
            />

            <div className="grid grid-cols-2 gap-2">
              <SmallField
                label="Google Txn Label"
                placeholder="Google transaction ID"
                value={rd.googleTxnLabel}
                onChange={(v) => setReceiptField("googleTxnLabel", v)}
              />
              <SmallField
                label="Google Txn ID"
                placeholder="-2635287451"
                value={rd.googleTxnId}
                onChange={(v) => setReceiptField("googleTxnId", v)}
              />
            </div>

            <SmallField
              label="Footer Line 1"
              placeholder="Payments may take up to 3 working days to be reflected"
              value={rd.footerLine1}
              onChange={(v) => setReceiptField("footerLine1", v)}
            />
            <SmallField
              label="Footer Line 2"
              placeholder="in your account"
              value={rd.footerLine2}
              onChange={(v) => setReceiptField("footerLine2", v)}
            />

            {/* Sliders for Spacing, Avatar, Name, Darkness, Text Size, Price Size & Box Height */}
            <div className="space-y-2 rounded-[12px] border border-[#E0E3E7] bg-white p-3">
              <p className="text-[12px] font-medium text-[#1F1F1F]">Adjust Spacing, Sizes &amp; Darkness</p>

              <RangeSlider
                label="Top White Space"
                value={rd.topPadding ?? 20}
                min={0}
                max={80}
                step={2}
                unit="px"
                onChange={(v) => setReceiptField("topPadding", v)}
              />

              <RangeSlider
                label="Avatar Circle Size"
                value={rd.avatarSize ?? 60}
                min={40}
                max={84}
                step={2}
                unit="px"
                onChange={(v) => setReceiptField("avatarSize", v)}
              />

              <RangeSlider
                label="Avatar to Name Gap"
                value={rd.nameGap ?? 24}
                min={10}
                max={44}
                step={1}
                unit="px"
                onChange={(v) => setReceiptField("nameGap", v)}
              />

              <RangeSlider
                label="Name Text Size"
                value={rd.nameSize ?? 16}
                min={12}
                max={24}
                step={0.5}
                unit="px"
                onChange={(v) => setReceiptField("nameSize", v)}
              />

              <RangeSlider
                label="Completed & Date Darkness"
                value={rd.statusWeight ?? 500}
                min={400}
                max={700}
                step={100}
                unit=""
                onChange={(v) => setReceiptField("statusWeight", v)}
              />

              <RangeSlider
                label="Price Size"
                value={rd.priceSize ?? 52}
                min={34}
                max={72}
                step={1}
                unit="px"
                onChange={(v) => setReceiptField("priceSize", v)}
              />

              <RangeSlider
                label="Box Text Size (Bada / Chhota)"
                value={rd.textSize ?? 14.5}
                min={11}
                max={20}
                step={0.5}
                unit="px"
                onChange={(v) => setReceiptField("textSize", v)}
              />

              <RangeSlider
                label="Box Vertical Length"
                value={rd.cardExtraHeight ?? 0}
                min={-40}
                max={200}
                step={4}
                unit="px"
                onChange={(v) => setReceiptField("cardExtraHeight", v)}
              />
            </div>

            {/* Avatar & Bank Logo Uploads (Per Transaction) */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <MiniUpload
                label={rd.avatarUrl ? "Change Avatar" : "Avatar Photo"}
                hasValue={Boolean(rd.avatarUrl)}
                onChange={uploadSvgAsset("avatarUrl")}
                onClear={() => setReceiptField("avatarUrl", "")}
              />
              <MiniUpload
                label={rd.bankLogoUrl ? "Change Bank" : "Bank Logo"}
                hasValue={Boolean(rd.bankLogoUrl)}
                onChange={uploadSvgAsset("bankLogoUrl")}
                onClear={() => setReceiptField("bankLogoUrl", "")}
              />
            </div>

            {/* Global UPI Logo */}
            <div className="space-y-2 rounded-[12px] border border-[#E0E3E7] bg-white p-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[12px] font-medium text-[#1F1F1F]">Global UPI Logo (All Receipts)</p>
                  <p className="text-[10px] text-[#5F6368]">
                    Ek baar upload ya SVG code paste karein — sabhi receipts par dikhega.
                  </p>
                </div>
                {globalUpiLogo ? (
                  <img
                    src={globalUpiLogo}
                    alt="UPI Logo"
                    className="h-7 w-12 rounded border border-[#E0E3E7] object-contain p-0.5"
                  />
                ) : null}
              </div>

              <div className="flex flex-wrap gap-2">
                <label className="press flex h-9 flex-1 cursor-pointer items-center justify-center rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[11px] font-medium text-[#0B57D0]">
                  {globalUpiLogo ? "Change UPI Image / SVG" : "Upload UPI Image / SVG"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                    onChange={uploadGlobalUpiFile}
                    className="hidden"
                  />
                </label>
                {globalUpiLogo ? (
                  <button
                    type="button"
                    onClick={clearGlobalUpiLogo}
                    className="press h-9 rounded-[10px] border border-[#C4C7C5] px-3 text-[11px] font-medium text-[#B3261E]"
                  >
                    Remove
                  </button>
                ) : null}
              </div>

              <div>
                <span className="text-[11px] text-[#5F6368]">Or Paste UPI SVG Code:</span>
                <textarea
                  rows={3}
                  value={upiSvgInput}
                  onChange={(e) => setUpiSvgInput(e.target.value)}
                  placeholder="<svg viewBox='0 0 100 40'>...</svg>"
                  className="mt-1 w-full rounded-[10px] border border-[#C4C7C5] bg-[#FAFBFD] p-2 font-mono text-[11px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
                />
                <button
                  type="button"
                  onClick={applyGlobalUpiSvgCode}
                  disabled={!upiSvgInput.trim()}
                  className="press mt-1.5 h-8 w-full rounded-[8px] bg-[#E8F0FE] text-[12px] font-medium text-[#0B57D0] disabled:opacity-40"
                >
                  Save SVG Code for All Receipts
                </button>
              </div>
            </div>

            {/* Live Preview Toggle */}
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="press mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-[10px] border border-[#0B57D0] bg-white text-[13px] font-medium text-[#0B57D0]"
            >
              <Eye size={15} />
              {showPreview ? "Hide Receipt Preview" : "Show Live Receipt Preview"}
            </button>

            {showPreview ? (
              <div className="mt-2 flex justify-center">
                <ReceiptSvg data={previewData} />
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* Optional Static Image Override */}
      <div className="mt-4 rounded-[14px] border border-[#DADCE0] p-3">
        <p className="text-[13px] font-medium text-[#202124]">Custom static receipt image (optional)</p>
        <p className="mt-1 text-[12px] text-[#5F6368]">
          Only upload if you want a static image instead of the editable SVG receipt above.
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-3 text-[13px] text-[#1F1F1F]">
            <ImageUp size={15} className="text-[#0B57D0]" />
            {form.receiptImage ? "Change image / SVG" : "Upload image / SVG"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
              onChange={uploadTransactionReceipt}
              className="hidden"
            />
          </label>
          {form.receiptImage ? (
            <button
              type="button"
              onClick={() => set({ receiptImage: "" })}
              className="press h-10 rounded-full border border-[#C4C7C5] px-3 text-[13px] text-[#B3261E]"
            >
              Remove
            </button>
          ) : null}
        </div>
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

function SmallField({ label, value, placeholder, onChange }) {
  return (
    <label className="block">
      <span className="text-[11px] text-[#5F6368]">{label}</span>
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-2.5 text-[13px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
      />
    </label>
  );
}

function RangeSlider({ label, value, min, max, step, unit, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#5F6368]">{label}</span>
        <span className="font-medium text-[#0B57D0]">
          {value}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-1.5 w-full touch-none cursor-pointer appearance-none rounded-full bg-[#DADCE0] accent-[#0B57D0]"
      />
    </div>
  );
}

function MiniUpload({ label, hasValue, onChange, onClear }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="press flex h-9 cursor-pointer items-center justify-center rounded-[10px] border border-[#C4C7C5] bg-white px-1.5 text-center text-[11px] font-medium text-[#0B57D0]">
        {label}
        <input type="file" accept="image/*" onChange={onChange} className="hidden" />
      </label>
      {hasValue ? (
        <button
          type="button"
          onClick={onClear}
          className="text-[10px] font-medium text-[#B3261E]"
        >
          Remove
        </button>
      ) : null}
    </div>
  );
}
