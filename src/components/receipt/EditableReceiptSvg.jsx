import { useRef, useState } from "react";

const FONT =
  '"Google Sans", "Product Sans", "Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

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
      className="h-auto w-full max-w-[393px] bg-white"
    >
      <defs>
        <clipPath id="receipt-root-clip">
          <rect width="393" height="772" fill="white" />
        </clipPath>
        <clipPath id="receipt-avatar-clip">
          <circle cx="196.5" cy="92" r="28" />
        </clipPath>
        <clipPath id="receipt-bank-clip">
          <rect x="34.5" y="347.5" width="48" height="30" rx="5" />
        </clipPath>
      </defs>

      <g clipPath="url(#receipt-root-clip)">
        {/* Clean White Background (No outer border) */}
        <rect width="393" height="772" fill="#FFFFFF" />

        {/* Top Circular Avatar with Grey Border */}
        <circle
          cx="196.5"
          cy="92"
          r="28"
          fill={d.avatarBg || "#C2175B"}
          stroke="#DADCE0"
          strokeWidth="1.5"
        />
        {d.avatarUrl ? (
          <image
            href={d.avatarUrl}
            x="168.5"
            y="64"
            width="56"
            height="56"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#receipt-avatar-clip)"
          />
        ) : (
          <text
            x="196.5"
            y="101"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT}
            fontSize="26"
            fontWeight="400"
          >
            {(d.avatarText || "M").slice(0, 2).toUpperCase()}
          </text>
        )}

        {/* Recipient Title ("To Harshit") */}
        <text
          x="196.5"
          y="146"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="16"
          fontWeight="500"
          letterSpacing="-0.1"
        >
          {d.toTitle}
        </text>

        {/* Amount ("₹400") */}
        <text
          x="196.5"
          y="222"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          letterSpacing="-0.5"
        >
          <tspan fontSize="34" fontWeight="400" dy="-7">
            {d.currency}
          </tspan>
          <tspan fontSize="52" fontWeight="400" dy="7" dx="2">
            {d.amount}
          </tspan>
        </text>

        {/* Status Row (Green Tick + "Completed") */}
        <g transform={`translate(${tickOffsetX - 154}, -16)`}>
          <path
            d="M160 284C160.788 284 161.568 283.845 162.296 283.543C163.024 283.242 163.685 282.8 164.243 282.243C164.8 281.685 165.242 281.024 165.543 280.296C165.845 279.568 166 278.788 166 278C166 277.212 165.845 276.432 165.543 275.704C165.242 274.976 164.8 274.315 164.243 273.757C163.685 273.2 163.024 272.758 162.296 272.457C161.568 272.155 160.788 272 160 272C158.409 272 156.883 272.632 155.757 273.757C154.632 274.883 154 276.409 154 278C154 279.591 154.632 281.117 155.757 282.243C156.883 283.368 158.409 284 160 284ZM159.845 280.427L163.179 276.427L162.155 275.573L159.288 279.013L157.805 277.529L156.862 278.471L158.862 280.471L159.378 280.987L159.845 280.427Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill="#1E8D3E"
          />
        </g>
        <text
          x="204"
          y="266"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="14"
          fontWeight="400"
        >
          {d.status}
        </text>

        {/* Center Divider Line */}
        <line
          x1="96"
          y1="280.5"
          x2="297"
          y2="280.5"
          stroke="#DADCE0"
          strokeLinecap="round"
        />

        {/* Date & Time */}
        <text
          x="196.5"
          y="308"
          textAnchor="middle"
          fill="#3C4043"
          fontFamily={FONT}
          fontSize="14"
          fontWeight="400"
        >
          {d.dateTime}
        </text>

        {/* Main Details Card (Same curve & spacing as 2nd image) */}
        <rect
          x="16.5"
          y="330.5"
          width="360"
          height="326"
          rx="16"
          fill="#FFFFFF"
          stroke="#DADCE0"
          strokeWidth="1"
        />

        {/* Card Top Divider */}
        <line x1="16.5" y1="394.5" x2="376.5" y2="394.5" stroke="#DADCE0" />

        {/* Bank Logo Box */}
        <rect
          x="34.5"
          y="347.5"
          width="48"
          height="30"
          rx="5"
          fill="#FFFFFF"
          stroke="#DADCE0"
        />
        {d.bankLogoUrl ? (
          <image
            href={d.bankLogoUrl}
            x="34.5"
            y="347.5"
            width="48"
            height="30"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#receipt-bank-clip)"
          />
        ) : (
          <text
            x="58.5"
            y="366"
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
          x="98"
          y="367.5"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="16"
          fontWeight="500"
          letterSpacing="-0.1"
        >
          {d.bankHeader}
        </text>

        {/* Right Down Chevron */}
        <path
          d="M354 360L352.59 358.59L348 363.17L343.41 358.59L342 360L348 366L354 360Z"
          fill="#444746"
        />

        {/* 1. UPI Transaction ID */}
        <text x="34.5" y="428" fill="#1F1F1F" fontFamily={FONT} fontSize="14.5" fontWeight="500">
          {d.upiTxnLabel}
        </text>
        <text x="34.5" y="450" fill="#444746" fontFamily={FONT} fontSize="13.5" fontWeight="400">
          {d.upiTxnId}
        </text>

        {/* 2. To Account */}
        <text x="34.5" y="490" fill="#1F1F1F" fontFamily={FONT} fontSize="14.5" fontWeight="500">
          {d.toAccountLabel}
        </text>
        <text x="34.5" y="512" fill="#444746" fontFamily={FONT} fontSize="13.5" fontWeight="400">
          {d.toUpiText}
        </text>

        {/* 3. From Account */}
        <text x="34.5" y="552" fill="#1F1F1F" fontFamily={FONT} fontSize="14.5" fontWeight="500">
          {d.fromAccountLabel}
        </text>
        <text x="34.5" y="574" fill="#444746" fontFamily={FONT} fontSize="13.5" fontWeight="400">
          {d.fromUpiText}
        </text>

        {/* 4. Google Transaction ID */}
        <text x="34.5" y="614" fill="#1F1F1F" fontFamily={FONT} fontSize="14.5" fontWeight="500">
          {d.googleTxnLabel}
        </text>
        <text x="34.5" y="636" fill="#444746" fontFamily={FONT} fontSize="13.5" fontWeight="400">
          {d.googleTxnId}
        </text>

        {/* Footer Disclaimer */}
        <text
          x="196.5"
          y="694"
          textAnchor="middle"
          fill="#444746"
          fontFamily={FONT}
          fontSize="11.5"
          fontWeight="400"
        >
          {d.footerLine1}
        </text>
        <text
          x="196.5"
          y="710"
          textAnchor="middle"
          fill="#444746"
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
            y="724"
            width="58"
            height="42"
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <text
            x="196.5"
            y="750"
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
      const scale = 3;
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
