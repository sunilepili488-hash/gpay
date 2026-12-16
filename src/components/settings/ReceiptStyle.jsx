import { useRef } from "react";
import { ArrowDown, ArrowUp, ImageUp, Plus, Trash2 } from "lucide-react";
import SizeControl from "./SizeControl";
import TextStyleControl from "./TextStyleControl";
import ResetSection from "./appearance/ResetSection";
import Avatar from "@/components/demo/Avatar";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";
import { fileToPngDataUrl } from "@/lib/demo/image";
import { hasDemoWord } from "@/lib/demo/receipt";
import { fontStack } from "@/lib/demo/fonts";
import { demoToast } from "@/lib/demo/toast";

export default function ReceiptStyle() {
  const { layout, setLayout } = useCustomize();
  const receipt = layout.receipt;
  const set = (patch) => setLayout({ receipt: { ...receipt, ...patch } });
  const fileRef = useRef(null);
  const statusOk = hasDemoWord(receipt.status.text);

  const uploadImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const image = await fileToPngDataUrl(file, 1400);
      set({ image });
      demoToast("Receipt image added");
    } catch {
      demoToast("Could not use this image");
    }
  };

  const addRow = () => {
    if (receipt.extraRows.length >= 6) return;
    set({
      extraRows: [
        ...receipt.extraRows,
        { id: `row${Date.now().toString(36)}`, label: "", value: "" },
      ],
    });
  };

  const updateRow = (id, patch) =>
    set({ extraRows: receipt.extraRows.map((row) => (row.id === id ? { ...row, ...patch } : row)) });

  const removeRow = (id) => set({ extraRows: receipt.extraRows.filter((row) => row.id !== id) });

  const moveRow = (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= receipt.extraRows.length) return;
    const next = [...receipt.extraRows];
    [next[index], next[target]] = [next[target], next[index]];
    set({ extraRows: next });
  };

  return (
    <div className="px-4">
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Live preview</h2>
      <div className="mt-2 rounded-[16px] border border-[#E0E3E7] bg-white p-4">
        <div className="flex flex-col items-center">
          <Avatar
            contact={{ name: "Aryan", color: "#3F51B5" }}
            size={Math.min(80, receipt.avatar)}
            letterSize={Math.min(36, receipt.avatarLetter)}
          />
          <p
            className="mt-2"
            style={{
              fontSize: Math.min(26, receipt.heading.size),
              fontFamily: fontStack(receipt.heading.font),
              fontWeight: receipt.heading.weight,
              color: receipt.heading.color,
            }}
          >
            {receipt.heading.text || "To"} Aryan
          </p>
          <p
            className="mt-1 leading-none"
            style={{
              fontSize: Math.min(44, receipt.amount.size),
              fontFamily: fontStack(receipt.amount.font),
              fontWeight: receipt.amount.weight,
              color: receipt.amount.color,
            }}
          >
            ₹450
          </p>
          <p
            className="mt-2"
            style={{
              fontSize: Math.min(18, receipt.status.size),
              fontFamily: fontStack(receipt.status.font),
              fontWeight: receipt.status.weight,
              color: receipt.status.color,
            }}
          >
            {statusOk ? receipt.status.text : "Completed ()"}
          </p>
        </div>
      </div>

      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Your receipt page image
      </h2>
      <p className="mt-1 text-[12px] leading-snug text-[#5F6368]">
        Upload a transparent PNG receipt-page design. It replaces the default receipt content while
        the app header and bottom action buttons stay visible.
      </p>

      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="press flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F]"
        >
          <ImageUp size={16} className="text-[#0B57D0]" /> Upload receipt page image
        </button>
        {receipt.image ? (
          <button
            type="button"
            onClick={() => set({ image: "" })}
            className="press text-[13px] font-medium text-[#0B57D0]"
          >
            Remove
          </button>
        ) : null}
        <input ref={fileRef} type="file" accept="image/png,image/webp,image/*" className="hidden" onChange={uploadImage} />
      </div>
      {receipt.image ? (
        <img
          src={receipt.image}
          alt="Your shop receipt"
          className="mt-3 w-full rounded-[12px] border border-[#DADCE0] object-contain"
        />
      ) : null}

      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Header</h2>

      <SizeControl
        label="Avatar circle size"
        value={receipt.avatar}
        min={56}
        max={140}
        onChange={(avatar) => set({ avatar })}
        onReset={() => set({ avatar: DEFAULT_LAYOUT.receipt.avatar })}
      />
      <SizeControl
        label="Avatar letter size"
        value={receipt.avatarLetter}
        min={20}
        max={72}
        onChange={(avatarLetter) => set({ avatarLetter })}
        onReset={() => set({ avatarLetter: DEFAULT_LAYOUT.receipt.avatarLetter })}
      />

      <TextStyleControl
        label="Heading"
        value={receipt.heading}
        min={14}
        max={32}
        text={receipt.heading.text}
        textLabel="Heading text (name is added after it)"
        onText={(text) => set({ heading: { ...receipt.heading, text } })}
        onChange={(heading) => set({ heading })}
        onReset={() => set({ heading: DEFAULT_LAYOUT.receipt.heading })}
      />

      <TextStyleControl
        label="Amount"
        value={receipt.amount}
        min={32}
        max={96}
        onChange={(amount) => set({ amount })}
        onReset={() => set({ amount: DEFAULT_LAYOUT.receipt.amount })}
      />

      <TextStyleControl
        label="Status line"
        value={receipt.status}
        min={11}
        max={24}
        text={receipt.status.text}
        textLabel="Status text (must keep the word )"
        hint={statusOk ? undefined : "Add the word “” – receipts must always say it is a ."}
        onText={(text) => set({ status: { ...receipt.status, text } })}
        onChange={(status) => set({ status })}
        onReset={() => set({ status: DEFAULT_LAYOUT.receipt.status })}
      />

      <TextStyleControl
        label="Date line"
        value={receipt.date}
        min={11}
        max={24}
        hint="The date itself comes from the transaction."
        onChange={(date) => set({ date })}
        onReset={() => set({ date: DEFAULT_LAYOUT.receipt.date })}
      />

      <TextStyleControl
        label="Card text"
        value={{ ...receipt.cardText, weight: 400, color: "#1F1F1F" }}
        min={11}
        max={18}
        allowColor={false}
        allowWeight={false}
        onChange={(cardText) => set({ cardText: { size: cardText.size, font: cardText.font } })}
        onReset={() => set({ cardText: DEFAULT_LAYOUT.receipt.cardText })}
      />

      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Action buttons
      </h2>
      <SizeControl
        label="Action button height"
        value={receipt.actionHeight}
        min={32}
        max={52}
        onChange={(actionHeight) => set({ actionHeight })}
        onReset={() => set({ actionHeight: DEFAULT_LAYOUT.receipt.actionHeight })}
      />
      <SizeControl
        label="Action button text size"
        value={receipt.actionText}
        min={12}
        max={18}
        onChange={(actionText) => set({ actionText })}
        onReset={() => set({ actionText: DEFAULT_LAYOUT.receipt.actionText })}
      />

      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Extra rows
      </h2>
      <p className="mt-1 text-[12px] leading-snug text-[#5F6368]">
        Up to 6 extra label + value rows inside the receipt card. A transaction can set its own rows.
      </p>

      <div className="mt-2">
        {receipt.extraRows.map((row, index) => (
          <div key={row.id} className="border-b border-[#F1F3F4] py-2">
            <div className="flex items-center gap-2">
              <input
                value={row.label}
                maxLength={30}
                placeholder="Label, e.g. Item"
                aria-label={`Extra row ${index + 1} label`}
                onChange={(event) => updateRow(row.id, { label: event.target.value })}
                className="h-9 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-3 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
              />
              <input
                value={row.value}
                maxLength={40}
                placeholder="Value, e.g. Ice cream"
                aria-label={`Extra row ${index + 1} value`}
                onChange={(event) => updateRow(row.id, { value: event.target.value })}
                className="h-9 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-3 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
              />
            </div>
            <div className="mt-1.5 flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Move row up"
                disabled={index === 0}
                onClick={() => moveRow(index, -1)}
                className="press grid h-7 w-7 place-items-center rounded-full border border-[#C4C7C5] disabled:opacity-30"
              >
                <ArrowUp size={13} className="text-[#5F6368]" />
              </button>
              <button
                type="button"
                aria-label="Move row down"
                disabled={index === receipt.extraRows.length - 1}
                onClick={() => moveRow(index, 1)}
                className="press grid h-7 w-7 place-items-center rounded-full border border-[#C4C7C5] disabled:opacity-30"
              >
                <ArrowDown size={13} className="text-[#5F6368]" />
              </button>
              <button
                type="button"
                aria-label="Delete row"
                onClick={() => removeRow(row.id)}
                className="press grid h-7 w-7 place-items-center rounded-full border border-[#C4C7C5]"
              >
                <Trash2 size={13} className="text-[#C5221F]" />
              </button>
            </div>
          </div>
        ))}

        <button
          type="button"
          disabled={receipt.extraRows.length >= 6}
          onClick={addRow}
          className="press mt-3 flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F] disabled:opacity-40"
        >
          <Plus size={16} className="text-[#0B57D0]" /> Add row
        </button>
      </div>

      <ResetSection keys={["receipt"]} />
    </div>
  );
}
