import { useState } from "react";
import { ImageUp, Trash2, X } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import { fileToDataUrl, fileToPngDataUrl } from "@/lib/demo/image";

const COLORS = ["#3F51B5", "#3E8E41", "#F4511E", "#6D4C41", "#00897B", "#8E24AA", "#C2185B", "#1565C0"];

export default function PersonForm({ contact, onSave, onDelete, onClose }) {
  const [name, setName] = useState(contact?.name || "");
  const [initial, setInitial] = useState(contact?.initial || "");
  const [color, setColor] = useState(contact?.color || COLORS[0]);
  const [photo, setPhoto] = useState(contact?.photo || "");
  const [phone, setPhone] = useState(contact?.phone || "");
  const [bankingName, setBankingName] = useState(contact?.fullBankingName || "");
  const [receiptImage, setReceiptImage] = useState(contact?.receiptImage || "");
  const [error, setError] = useState("");

  const letter = (initial || name.trim().charAt(0) || "?").toUpperCase();
  const preview = {
    name: name || "New person",
    initial: letter,
    color,
    photo,
  };

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file, 256);
      setPhoto(dataUrl);
      setError("");
    } catch {
      setError("Could not use this photo");
    }
  };

  const uploadReceipt = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      let dataUrl;
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const raw = await file.text();
        // Keep SVG uploads self-contained and prevent embedded scripts or external resources.
        const cleaned = raw
          .replace(/<script[\s\S]*?<\/script>/gi, "")
          .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
          .replace(/(?:href|xlink:href)\s*=\s*("|')\s*(?:https?:|javascript:|data:text\/html)[\s\S]*?\1/gi, "");
        dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleaned)}`;
      } else {
        dataUrl = await fileToPngDataUrl(file, 1000);
      }
      setReceiptImage(dataUrl);
      setError("");
    } catch {
      setError("Could not use this receipt image");
    }
  };

  const save = () => {
    if (!name.trim()) {
      setError("Add a name");
      return;
    }
    onSave({
      name: name.trim(),
      initial: letter,
      color,
      photo,
      phone: phone.trim() || "+91 90000 00000",
      fullBankingName: bankingName.trim() || name.trim(),
      receiptImage,
    });
  };

  return (
    <div className="mx-4 mt-4 rounded-[20px] bg-[#F4F7FC] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[17px] text-[#1F1F1F]">{contact ? "Edit person" : "Add person"}</p>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="press grid h-8 w-8 place-items-center rounded-full bg-white"
        >
          <X size={16} className="text-[#5F6368]" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <Avatar contact={preview} size={56} letterSize={22} />
        <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-4 text-[13px] text-[#1F1F1F]">
          <ImageUp size={15} className="text-[#0B57D0]" /> Photo
          <input type="file" accept="image/*" onChange={upload} className="hidden" />
        </label>
        {photo ? (
          <button
            type="button"
            onClick={() => setPhoto("")}
            className="press text-[13px] font-medium text-[#C5221F]"
          >
            Remove
          </button>
        ) : null}
      </div>

      <Field label="Name">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Aryan"
          className="h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </Field>

      <div className="mt-3 flex gap-2">
        <label className="w-20">
          <span className="text-[13px] text-[#5F6368]">Letter</span>
          <input
            value={initial}
            onChange={(event) => setInitial(event.target.value.slice(0, 2))}
            placeholder="A"
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-center text-[15px] uppercase outline-none focus:border-[#0B57D0]"
          />
        </label>
        <label className="flex-1">
          <span className="text-[13px] text-[#5F6368]">Phone</span>
          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 90000 00000"
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
          />
        </label>
      </div>

      <Field label="Banking name (shown in the Pay flow)">
        <input
          value={bankingName}
          onChange={(event) => setBankingName(event.target.value)}
          placeholder={name || "Aryan Mehta"}
          className="h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </Field>

      <div className="mt-4 rounded-[14px] border border-[#DADCE0] bg-white p-3">
        <p className="text-[14px] font-medium text-[#1F1F1F]">Individual receipt page</p>
        <p className="mt-1 text-[12px] leading-snug text-[#5F6368]">
          Set a different image or SVG for this person. It will be used on all receipts linked to this person.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <label className="press flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] px-3 text-[12px] text-[#1F1F1F]">
            <ImageUp size={14} className="text-[#0B57D0]" /> Upload image / SVG
            <input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" onChange={uploadReceipt} className="hidden" />
          </label>
          {receiptImage ? (
            <button type="button" onClick={() => setReceiptImage("")} className="press text-[12px] font-medium text-[#C5221F]">
              Remove custom receipt
            </button>
          ) : null}
        </div>
        {receiptImage ? (
          <img src={receiptImage} alt="Individual receipt preview" className="mt-3 max-h-40 max-w-full object-contain" />
        ) : (
          <p className="mt-2 text-[11px] text-[#5F6368]">No individual design set. The general Receipt style design will be used.</p>
        )}
      </div>

      <p className="mt-3 text-[13px] text-[#5F6368]">Circle colour</p>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {COLORS.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`Colour ${option}`}
            onClick={() => setColor(option)}
            className={`h-8 w-8 rounded-full border-2 ${
              color === option ? "border-[#0B57D0]" : "border-white"
            }`}
            style={{ backgroundColor: option }}
          />
        ))}
        <input
          type="color"
          aria-label="Custom colour"
          value={color}
          onChange={(event) => setColor(event.target.value)}
          className="h-8 w-10 cursor-pointer rounded-[8px] border border-[#C4C7C5] bg-white"
        />
      </div>

      {error ? <p className="mt-2 text-[13px] text-[#C5221F]">{error}</p> : null}

      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={save}
          className="press h-11 flex-1 rounded-full bg-[#0B57D0] text-[15px] font-medium text-white"
        >
          Save
        </button>
        {onDelete ? (
          <button
            type="button"
            aria-label="Delete person"
            onClick={onDelete}
            className="press grid h-11 w-11 place-items-center rounded-full border border-[#C4C7C5] bg-white"
          >
            <Trash2 size={18} className="text-[#C5221F]" />
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="mt-3 block">
      <span className="text-[13px] text-[#5F6368]">{label}</span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}
