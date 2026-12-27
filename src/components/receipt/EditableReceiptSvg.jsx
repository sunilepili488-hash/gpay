import { useRef, useState } from "react";

const FONT = '"Roboto", "Google Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const DEFAULT_RECEIPT_DATA = {
  avatarText: "M",
  avatarBg: "#C2175B",
  avatarUrl: "",
  toTitle: "To Mom",
  currency: "₹",
  amount: "1000",
  status: "Completed",
  dateTime: "17 Nov 2025, 6:26 pm",
  bankHeader: "ICICI Bank •••• 2020",
  bankLogoUrl: "",
  upiTxnLabel: "UPI transaction ID",
  upiTxnId: "114287233868",
  toAccountLabel: "To: SBI Bank •••• 3212",
  toUpiText: "Google Pay • alexmercer@okicici",
  fromAccountLabel: "From: ICICI Bank •••• 2090",
  fromUpiText: "Google Pay • alexmercer@okicici",
  googleTxnLabel: "Google transaction ID",
  googleTxnId: "CICAgUihmcn3Dg",
  footerLine1: "Payments may take up to 3 working days to be reflected",
  footerLine2: "in your account",
  footerLogoUrl: "",
};

export function ReceiptSvg({ data = DEFAULT_RECEIPT_DATA, svgRef }) {
  const d = { ...DEFAULT_RECEIPT_DATA, ...data };
  const statusApproxHalf = Math.max(24, (d.status?.length || 9) * 3.8);
  const tickOffsetX = 196.5 - statusApproxHalf - 16;

  return (
    <svg
      ref={svgRef}
      width="393"
      height="772"
      viewBox="0 0 393 772"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[393px] rounded-xl border border-[#E5E7EB] bg-white shadow-sm"
    >
      <defs>
        <clipPath id="receipt-root-clip">
          <rect width="393" height="772" fill="white" />
        </clipPath>
        <clipPath id="receipt-avatar-clip">
          <circle cx="197" cy="120" r="26.5" />
        </clipPath>
        <clipPath id="receipt-bank-clip">
          <rect x="38.5" y="377.5" width="45" height="27" rx="3.5" />
        </clipPath>
      </defs>

      <g clipPath="url(#receipt-root-clip)">
        {/* White Background */}
        <rect width="393" height="772" fill="#FFFFFF" />

        {/* Top Circular Avatar */}
        <circle
          cx="197"
          cy="120"
          r="26.5"
          fill={d.avatarBg || "#C2175B"}
          stroke="#464646"
          strokeWidth="1"
        />
        {d.avatarUrl ? (
          <image
            href={d.avatarUrl}
            x="170.5"
            y="93.5"
            width="53"
            height="53"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#receipt-avatar-clip)"
          />
        ) : (
          <text
            x="197"
            y="128"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT}
            fontSize="22"
            fontWeight="500"
          >
            {(d.avatarText || "M").slice(0, 2).toUpperCase()}
          </text>
        )}

        {/* Recipient Title ("To Mom") */}
        <text
          x="196.5"
          y="170"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="16"
          fontWeight="500"
        >
          {d.toTitle}
        </text>

        {/* Amount ("₹1000" / "₹200") */}
        <text
          x="196.5"
          y="240"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
        >
          <tspan fontSize="34" fontWeight="400" dy="-6">
            {d.currency}
          </tspan>
          <tspan fontSize="50" fontWeight="400" dy="6" dx="2">
            {d.amount}
          </tspan>
        </text>

        {/* Status Row (Green Tick + "Completed") */}
        <g transform={`translate(${tickOffsetX - 154}, 0)`}>
          <path
            d="M160 284C160.788 284 161.568 283.845 162.296 283.543C163.024 283.242 163.685 282.8 164.243 282.243C164.8 281.685 165.242 281.024 165.543 280.296C165.845 279.568 166 278.788 166 278C166 277.212 165.845 276.432 165.543 275.704C165.242 274.976 164.8 274.315 164.243 273.757C163.685 273.2 163.024 272.758 162.296 272.457C161.568 272.155 160.788 272 160 272C158.409 272 156.883 272.632 155.757 273.757C154.632 274.883 154 276.409 154 278C154 279.591 154.632 281.117 155.757 282.243C156.883 283.368 158.409 284 160 284ZM159.845 280.427L163.179 276.427L162.155 275.573L159.288 279.013L157.805 277.529L156.862 278.471L158.862 280.471L159.378 280.987L159.845 280.427Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill="#1E8D3E"
          />
        </g>
        <text
          x="204"
          y="282"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="14"
          fontWeight="500"
        >
          {d.status}
        </text>

        {/* Center Divider Line */}
        <line
          x1="87.5"
          y1="295.5"
          x2="306.5"
          y2="295.5"
          stroke="#C6C6C6"
          strokeLinecap="round"
        />

        {/* Date & Time */}
        <text
          x="196.5"
          y="325"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="14"
          fontWeight="500"
        >
          {d.dateTime}
        </text>

        {/* Main Details Card */}
        <rect
          x="22.5"
          y="361.5"
          width="348"
          height="307"
          rx="16"
          fill="#FFFFFF"
          stroke="#C6C6C6"
          strokeWidth="1"
        />

        {/* Card Top Divider */}
        <line x1="22" y1="420.5" x2="371" y2="420.5" stroke="#C6C6C6" />

        {/* Bank Logo Box */}
        <rect
          x="38.5"
          y="377.5"
          width="45"
          height="27"
          rx="3.5"
          fill="#FFFFFF"
          stroke="#C6C6C6"
        />
        {d.bankLogoUrl ? (
          <image
            href={d.bankLogoUrl}
            x="38.5"
            y="377.5"
            width="45"
            height="27"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#receipt-bank-clip)"
          />
        ) : (
          <text
            x="61"
            y="395"
            textAnchor="middle"
            fill="#5F6368"
            fontFamily={FONT}
            fontSize="10"
            fontWeight="600"
          >
            BANK
          </text>
        )}

        {/* Bank Header Text */}
        <text
          x="100"
          y="396"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="15.5"
          fontWeight="400"
        >
          {d.bankHeader}
        </text>

        {/* Right Down Chevron */}
        <path
          d="M349 389L347.59 387.59L343 392.17L338.41 387.59L337 389L343 395L349 389Z"
          fill="#1F1F1F"
        />

        {/* 1. UPI Transaction ID */}
        <text x="38.5" y="454" fill="#1F1F1F" fontFamily={FONT} fontSize="14" fontWeight="500">
          {d.upiTxnLabel}
        </text>
        <text x="38.5" y="476" fill="#444746" fontFamily={FONT} fontSize="12.5" fontWeight="400">
          {d.upiTxnId}
        </text>

        {/* 2. To Account */}
        <text x="38.5" y="512" fill="#1F1F1F" fontFamily={FONT} fontSize="14" fontWeight="500">
          {d.toAccountLabel}
        </text>
        <text x="38.5" y="534" fill="#444746" fontFamily={FONT} fontSize="12.5" fontWeight="400">
          {d.toUpiText}
        </text>

        {/* 3. From Account */}
        <text x="38.5" y="570" fill="#1F1F1F" fontFamily={FONT} fontSize="14" fontWeight="500">
          {d.fromAccountLabel}
        </text>
        <text x="38.5" y="592" fill="#444746" fontFamily={FONT} fontSize="12.5" fontWeight="400">
          {d.fromUpiText}
        </text>

        {/* 4. Google Transaction ID */}
        <text x="38.5" y="628" fill="#1F1F1F" fontFamily={FONT} fontSize="14" fontWeight="500">
          {d.googleTxnLabel}
        </text>
        <text x="38.5" y="650" fill="#444746" fontFamily={FONT} fontSize="12.5" fontWeight="400">
          {d.googleTxnId}
        </text>

        {/* Footer Disclaimer */}
        <text
          x="196.5"
          y="703"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="11.5"
          fontWeight="400"
        >
          {d.footerLine1}
        </text>
        <text
          x="196.5"
          y="719"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="11.5"
          fontWeight="400"
        >
          {d.footerLine2}
        </text>

        {/* Bottom UPI Logo */}
        {d.footerLogoUrl ? (
          <image
            href={d.footerLogoUrl}
            x="168"
            y="730"
            width="58"
            height="42"
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <text
            x="197"
            y="756"
            textAnchor="middle"
            fill="#5F6368"
            fontFamily={FONT}
            fontSize="14"
            fontWeight="700"
            letterSpacing="1.5"
          >
            UPI
          </text>
        )}
      </g>
    </svg>
  );
}

export default function EditableReceiptGenerator({ initialData }) {
  const [form, setForm] = useState({ ...DEFAULT_RECEIPT_DATA, ...(initialData || {}) });
  const svgRef = useRef(null);

  const setField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleImageUpload = (key) => (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setField(key, String(reader.result || ""));
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const downloadPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const scale = 3; // High-res PNG
      const canvas = document.createElement("canvas");
      canvas.width = 393 * scale;
      canvas.height = 772 * scale;
      const ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);

      const link = document.createElement("a");
      link.download = `receipt-${form.amount || "pay"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    };
    img.src = url;
  };

  return (
    <div className="mx-auto grid max-w-4xl gap-6 p-4 md:grid-cols-2">
      {/* Live Receipt Preview */}
      <div className="flex flex-col items-center gap-3">
        <ReceiptSvg data={form} svgRef={svgRef} />
        <button
          type="button"
          onClick={downloadPng}
          className="h-11 w-full max-w-[393px] rounded-full bg-[#0B57D0] text-[15px] font-medium text-white"
        >
          Download Receipt PNG
        </button>
      </div>

      {/* Edit All Fields */}
      <div className="space-y-3 rounded-2xl border border-[#E0E3E7] bg-white p-4">
        <h3 className="text-[16px] font-semibold text-[#1F1F1F]">Edit Receipt Details</h3>

        <Field label="Recipient Title" value={form.toTitle} onChange={(v) => setField("toTitle", v)} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Amount" value={form.amount} onChange={(v) => setField("amount", v)} />
          <Field label="Status" value={form.status} onChange={(v) => setField("status", v)} />
        </div>
        <Field label="Date & Time" value={form.dateTime} onChange={(v) => setField("dateTime", v)} />
        <Field label="Bank Header" value={form.bankHeader} onChange={(v) => setField("bankHeader", v)} />

        <div className="grid grid-cols-2 gap-2">
          <Field label="UPI Txn Label" value={form.upiTxnLabel} onChange={(v) => setField("upiTxnLabel", v)} />
          <Field label="UPI Txn ID" value={form.upiTxnId} onChange={(v) => setField("upiTxnId", v)} />
        </div>

        <Field label="To Account" value={form.toAccountLabel} onChange={(v) => setField("toAccountLabel", v)} />
        <Field label="To UPI Text" value={form.toUpiText} onChange={(v) => setField("toUpiText", v)} />

        <Field label="From Account" value={form.fromAccountLabel} onChange={(v) => setField("fromAccountLabel", v)} />
        <Field label="From UPI Text" value={form.fromUpiText} onChange={(v) => setField("fromUpiText", v)} />

        <div className="grid grid-cols-2 gap-2">
          <Field label="Google Txn Label" value={form.googleTxnLabel} onChange={(v) => setField("googleTxnLabel", v)} />
          <Field label="Google Txn ID" value={form.googleTxnId} onChange={(v) => setField("googleTxnId", v)} />
        </div>

        <Field label="Footer Line 1" value={form.footerLine1} onChange={(v) => setField("footerLine1", v)} />
        <Field label="Footer Line 2" value={form.footerLine2} onChange={(v) => setField("footerLine2", v)} />

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Field label="Avatar Letter" value={form.avatarText} onChange={(v) => setField("avatarText", v)} />
          <label className="flex flex-col gap-1 text-[12px] text-[#5F6368]">
            Avatar Color
            <input
              type="color"
              value={form.avatarBg}
              onChange={(e) => setField("avatarBg", e.target.value)}
              className="h-9 w-full rounded-lg border border-[#C4C7C5]"
            />
          </label>
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1 text-[12px]">
          <UploadButton label="Avatar Photo" onChange={handleImageUpload("avatarUrl")} />
          <UploadButton label="Bank Logo" onChange={handleImageUpload("bankLogoUrl")} />
          <UploadButton label="UPI Logo" onChange={handleImageUpload("footerLogoUrl")} />
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="text-[12px] text-[#5F6368]">{label}</span>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-0.5 h-9 w-full rounded-lg border border-[#C4C7C5] px-2.5 text-[13px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
      />
    </label>
  );
}

function UploadButton({ label, onChange }) {
  return (
    <label className="flex h-9 cursor-pointer items-center justify-center rounded-lg border border-[#C4C7C5] text-[#0B57D0]">
      {label}
      <input type="file" accept="image/*" onChange={onChange} className="hidden" />
    </label>
  );
}