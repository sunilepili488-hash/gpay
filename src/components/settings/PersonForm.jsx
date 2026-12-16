
import { useState } from "react";
import {
  ImageUp,
  Trash2,
  X,
  Code,
  Check,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import Avatar from "@/components/demo/Avatar";
import { fileToDataUrl, fileToPngDataUrl } from "@/lib/demo/image";

const COLORS = [
  "#3F51B5",
  "#3E8E41",
  "#F4511E",
  "#6D4C41",
  "#00897B",
  "#8E24AA",
  "#C2185B",
  "#1565C0",
];

function getSvgCode(dataUrl) {
  if (!dataUrl?.startsWith("data:image/svg+xml")) return "";

  try {
    const content = dataUrl.split(",").slice(1).join(",");
    return decodeURIComponent(content);
  } catch {
    return "";
  }
}

// Basic SVG validation and sanitization.
function sanitizeSvg(input) {
  let svg = String(input || "").trim();

  if (!svg || !/<svg[\s>]/i.test(svg)) {
    throw new Error("Enter valid SVG markup starting with <svg>.");
  }

  if (!/<\/svg\s*>/i.test(svg) && !/<svg[^>]*\/\s*>/i.test(svg)) {
    throw new Error("SVG closing tag is missing.");
  }

  svg = svg
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<(foreignObject|iframe|object|embed)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<(foreignObject|iframe|object|embed)\b[^>]*\/\s*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/@import[^;}]*(;|$)/gi, "")
    .replace(/url\(\s*(['"]?)(https?:|javascript:|data:)[^)]*\)/gi, "none")
    .replace(/(?:href|xlink:href)\s*=\s*("[^"]*"|'[^']*')/gi, (match) => {
      if (/=\s*["']\s*(#|data:image\/(?:png|jpeg|webp);base64,)/i.test(match)) {
        return match;
      }
      return "";
    });

  if (/<script\b|<foreignObject\b|javascript:/i.test(svg)) {
    throw new Error("SVG contains unsupported content.");
  }

  return svg;
}

export default function PersonForm({
  contact,
  onSave,
  onDelete,
  onClose,
}) {
  const [name, setName] = useState(contact?.name || "");
  const [initial, setInitial] = useState(contact?.initial || "");
  const [color, setColor] = useState(contact?.color || COLORS[0]);
  const [photo, setPhoto] = useState(contact?.photo || "");
  const [phone, setPhone] = useState(contact?.phone || "");
  const [bankingName, setBankingName] = useState(
    contact?.fullBankingName || ""
  );

  const [receiptImage, setReceiptImage] = useState(
    contact?.receiptImage || ""
  );

  const [svgCode, setSvgCode] = useState(
    getSvgCode(contact?.receiptImage || "")
  );

  const [svgEditorOpen, setSvgEditorOpen] = useState(false);
  const [error, setError] = useState("");

  const letter = (
    initial || name.trim().charAt(0) || "?"
  ).toUpperCase();

  const preview = {
    name: name || "New person",
    initial: letter,
    color,
    photo,
  };

  // Contact photo upload.
  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    try {
      const dataUrl = await fileToDataUrl(file, 256);
      setPhoto(dataUrl);
      setError("");
    } catch {
      setError("Could not use this photo.");
    }
  };

  // Receipt image upload: raster images only.
  const uploadReceiptImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Please select a PNG, JPG or WEBP image.");
      return;
    }

    try {
      const dataUrl = await fileToPngDataUrl(file, 1000);

      setReceiptImage(dataUrl);
      setSvgCode("");
      setSvgEditorOpen(false);
      setError("");
    } catch {
      setError("Could not use this receipt image.");
    }
  };

  // Upload an SVG file directly.
  const uploadSvgImage = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (
      file.type !== "image/svg+xml" &&
      !file.name.toLowerCase().endsWith(".svg")
    ) {
      setError("Please select a valid SVG file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("SVG file must be smaller than 2 MB.");
      return;
    }

    try {
      const svgText = await file.text();
      const safeSvg = sanitizeSvg(svgText);
      const dataUrl =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(safeSvg);

      setReceiptImage(dataUrl);
      setSvgCode("");
      setSvgEditorOpen(false);
      setError("");
    } catch (err) {
      setError(err.message || "Could not upload SVG image.");
    }
  };

  // Apply SVG code entered manually.
  const applySvg = () => {
    try {
      const safeSvg = sanitizeSvg(svgCode);

      const dataUrl =
        "data:image/svg+xml;charset=utf-8," +
        encodeURIComponent(safeSvg);

      setReceiptImage(dataUrl);
      setError("");
      setSvgEditorOpen(false);
    } catch (err) {
      setError(err.message || "Invalid SVG code.");
    }
  };

  const removeReceiptDesign = () => {
    setReceiptImage("");
    setSvgCode("");
    setSvgEditorOpen(false);
    setError("");
  };

  // Save contact and individual receipt design.
  const save = () => {
    if (!name.trim()) {
      setError("Add a name.");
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

      {/* Form Header */}
      <div className="flex items-center justify-between">
        <p className="text-[17px] text-[#1F1F1F]">
          {contact ? "Edit person" : "Add person"}
        </p>

        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="press grid h-8 w-8 place-items-center rounded-full bg-white"
        >
          <X size={16} className="text-[#5F6368]" />
        </button>
      </div>

      {/* Contact Photo */}
      <div className="mt-3 flex items-center gap-3">
        <Avatar
          contact={preview}
          size={56}
          letterSize={22}
        />

        <label className="press flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-4 text-[13px] text-[#1F1F1F]">
          <ImageUp size={15} className="text-[#0B57D0]" />
          Photo

          <input
            type="file"
            accept="image/*"
            onChange={upload}
            className="hidden"
          />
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

      {/* Name */}
      <Field label="Name">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Aryan"
          className="h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </Field>

      {/* Letter and Phone */}
      <div className="mt-3 flex gap-2">
        <label className="w-20">
          <span className="text-[13px] text-[#5F6368]">
            Letter
          </span>

          <input
            value={initial}
            onChange={(event) =>
              setInitial(event.target.value.slice(0, 2))
            }
            placeholder="A"
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-center text-[15px] uppercase outline-none focus:border-[#0B57D0]"
          />
        </label>

        <label className="flex-1">
          <span className="text-[13px] text-[#5F6368]">
            Phone
          </span>

          <input
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 90000 00000"
            className="mt-1 h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
          />
        </label>
      </div>

      {/* Banking Name */}
      <Field label="Banking name (shown in the Pay flow)">
        <input
          value={bankingName}
          onChange={(event) => setBankingName(event.target.value)}
          placeholder={name || "Aryan Mehta"}
          className="h-11 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[15px] outline-none focus:border-[#0B57D0]"
        />
      </Field>

      {/* Individual Receipt Design */}
      <div className="mt-4 rounded-[14px] border border-[#DADCE0] bg-white p-3">

        <p className="text-[14px] font-medium text-[#1F1F1F]">
          Individual receipt page
        </p>

        <p className="mt-1 text-[12px] leading-snug text-[#5F6368]">
          Set a separate image or custom SVG design for this person's
          simulated receipts.
        </p>

        {/* Separate Image and SVG buttons */}
        <div className="mt-3 flex flex-wrap items-center gap-2">

          {/* Image Upload */}
          <label className="press flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-3 text-[12px] text-[#1F1F1F]">
            <ImageUp size={14} className="text-[#0B57D0]" />
            Upload Image

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={uploadReceiptImage}
              className="hidden"
            />
          </label>

          {/* Direct SVG file upload */}
          <label className="press flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-3 text-[12px] text-[#1F1F1F]">
            <ImageUp size={14} className="text-[#0B57D0]" />
            SVG Image

            <input
              type="file"
              accept=".svg,image/svg+xml"
              onChange={uploadSvgImage}
              className="hidden"
            />
          </label>

          {/* SVG Code Editor Toggle */}
          <button
            type="button"
            onClick={() => {
              setSvgEditorOpen((value) => !value);
              setError("");
            }}
            className="press flex h-9 items-center gap-2 rounded-full border border-[#C4C7C5] bg-white px-3 text-[12px] text-[#1F1F1F]"
          >
            <Code size={14} className="text-[#0B57D0]" />
            Enter SVG Code

            {svgEditorOpen ? (
              <ChevronUp size={14} />
            ) : (
              <ChevronDown size={14} />
            )}
          </button>
        </div>

        {/* SVG Editor */}
        {svgEditorOpen ? (
          <div className="mt-3 rounded-[12px] border border-[#DADCE0] bg-[#F8FAFD] p-3">

            <p className="text-[13px] font-medium text-[#1F1F1F]">
              SVG Code Editor
            </p>

            <p className="mt-1 text-[11px] text-[#5F6368]">
              Paste your complete SVG markup below, starting with
              &lt;svg&gt; and ending with &lt;/svg&gt;.
            </p>

            <textarea
              value={svgCode}
              onChange={(event) => setSvgCode(event.target.value)}
              placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200">\n  <rect width="300" height="200" fill="#ffffff"/>\n</svg>'}
              spellCheck={false}
              className="mt-3 min-h-[180px] w-full resize-y rounded-[10px] border border-[#C4C7C5] bg-white p-3 font-mono text-[12px] leading-relaxed text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
            />

            <div className="mt-3 flex gap-2">

              <button
                type="button"
                onClick={applySvg}
                className="press flex h-9 flex-1 items-center justify-center gap-2 rounded-full bg-[#0B57D0] px-3 text-[12px] font-medium text-white"
              >
                <Check size={14} />
                Apply SVG
              </button>

              <button
                type="button"
                onClick={() => {
                  setSvgCode("");
                  setError("");
                }}
                className="press h-9 rounded-full border border-[#C4C7C5] bg-white px-4 text-[12px] text-[#1F1F1F]"
              >
                Clear
              </button>

            </div>
          </div>
        ) : null}

        {/* Receipt Preview */}
        {receiptImage ? (
          <div className="mt-3 rounded-[10px] border border-[#DADCE0] bg-[#F8FAFD] p-2">

            <p className="mb-2 text-[12px] font-medium text-[#1F1F1F]">
              Receipt design preview
            </p>

            <img
              src={receiptImage}
              alt="Individual receipt design preview"
              className="max-h-48 max-w-full object-contain"
            />

            <button
              type="button"
              onClick={removeReceiptDesign}
              className="press mt-2 text-[12px] font-medium text-[#C5221F]"
            >
              Remove custom receipt design
            </button>
          </div>
        ) : (
          <p className="mt-2 text-[11px] text-[#5F6368]">
            No individual design set. The general Receipt style design will be used.
          </p>
        )}
      </div>

      {/* Circle Colour */}
      <p className="mt-3 text-[13px] text-[#5F6368]">
        Circle colour
      </p>

      <div className="mt-1.5 flex flex-wrap gap-2">

        {COLORS.map((option) => (
          <button
            key={option}
            type="button"
            aria-label={`Colour ${option}`}
            onClick={() => setColor(option)}
            className={`h-8 w-8 rounded-full border-2 ${
              color === option
                ? "border-[#0B57D0]"
                : "border-white"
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

      {/* Error */}
      {error ? (
        <p className="mt-2 text-[13px] text-[#C5221F]">
          {error}
        </p>
      ) : null}

      {/* Save and Delete */}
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
      <span className="text-[13px] text-[#5F6368]">
        {label}
      </span>

      <span className="mt-1 block">
        {children}
      </span>
    </label>
  );
}
