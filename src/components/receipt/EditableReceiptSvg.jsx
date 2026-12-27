import { useRef, useState } from "react";

const FONT =
  '"Google Sans", "Product Sans", "Plus Jakarta Sans", "DM Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';

export const DEFAULT_RECEIPT_DATA = {
  avatarText: "M",
  avatarBg: "#C2175B",
  avatarUrl: "",
  toTitle: "To Mom",
  phone: "+91 ••••• •2300",
  currency: "₹",
  amount: "1,100",
  status: "Completed",
  dateTime: "25 Dec 2026, 12:51 pm",
  bankHeader: "State Bank of India 1820",
  bankLogoUrl: "",
  upiTxnLabel: "UPI reference number",
  upiTxnId: "348365893493",
  toAccountLabel: "To: GOPAL MIC SHARMA",
  toUpiText: "1988@okhdfcbank on Google Pay",
  fromAccountLabel: "From: ARYAN AMRITLAL SAGAR (Kotak Mahindra Bank)",
  fromUpiText: "7899@okaxis on Google Pay",
  googleTxnLabel: "Google transaction ID",
  googleTxnId: "-2635287451",
  footerLine1: "Payments may take up to 3 working days to be reflected",
  footerLine2: "in your account",
  footerLogoUrl: "",
  // Sliders
  statusWeight: 500,
  priceSize: 52,
  textSize: 14.5,
  cardExtraHeight: 0,
};

function wrapLines(text, maxChars) {
  const str = String(text || "").trim();
  if (!str) return [""];
  const words = str.split(/\s+/);
  const lines = [];
  let current = "";

  for (const word of words) {
    if (!current) {
      if (word.length > maxChars) {
        let rest = word;
        while (rest.length > maxChars) {
          lines.push(rest.slice(0, maxChars));
          rest = rest.slice(maxChars);
        }
        current = rest;
      } else {
        current = word;
      }
    } else if (current.length + 1 + word.length <= maxChars) {
      current += " " + word;
    } else {
      lines.push(current);
      if (word.length > maxChars) {
        let rest = word;
        while (rest.length > maxChars) {
          lines.push(rest.slice(0, maxChars));
          rest = rest.slice(maxChars);
        }
        current = rest;
      } else {
        current = word;
      }
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function ReceiptSvg({ data = DEFAULT_RECEIPT_DATA, svgRef }) {
  const d = { ...DEFAULT_RECEIPT_DATA, ...data };

  const statusWeight = Number(d.statusWeight) || 500;
  const statusColor = statusWeight >= 600 ? "#111111" : statusWeight >= 500 ? "#1F1F1F" : "#3C4043";
  const priceSize = Number(d.priceSize) || 52;
  const currencySize = Math.round(priceSize * 0.65);
  const textSize = Number(d.textSize) || 14.5;
  const subTextSize = Math.max(11, Number((textSize - 1).toFixed(1)));
  const cardExtraHeight = Number(d.cardExtraHeight) || 0;

  // Max characters that fit cleanly inside x=34.5..360 (width ~325px)
  const maxLabelChars = Math.max(22, Math.floor(315 / (textSize * 0.56)));
  const maxSubChars = Math.max(24, Math.floor(315 / (subTextSize * 0.55)));
  const maxBankChars = Math.max(18, Math.floor(235 / (16 * 0.56)));

  const hasPhone = Boolean(String(d.phone || "").trim());
  const topShift = hasPhone ? 18 : 0;

  const amountY = 216 + topShift;
  const statusY = 260 + topShift;
  const dividerY = 274.5 + topShift;
  const dateY = 302 + topShift;
  const cardTopY = 324.5 + topShift;

  const bankLines = wrapLines(d.bankHeader, maxBankChars).slice(0, 2);
  const headerHeight = bankLines.length > 1 ? 74 : 64;
  const cardDividerY = cardTopY + headerHeight;

  const sections = [
    {
      labelLines: wrapLines(d.upiTxnLabel, maxLabelChars),
      subLines: wrapLines(d.upiTxnId, maxSubChars),
    },
    {
      labelLines: wrapLines(d.toAccountLabel, maxLabelChars),
      subLines: wrapLines(d.toUpiText, maxSubChars),
    },
    {
      labelLines: wrapLines(d.fromAccountLabel, maxLabelChars),
      subLines: wrapLines(d.fromUpiText, maxSubChars),
    },
    {
      labelLines: wrapLines(d.googleTxnLabel, maxLabelChars),
      subLines: wrapLines(d.googleTxnId, maxSubChars),
    },
  ];

  const labelLineH = Math.round(textSize * 1.32);
  const subLineH = Math.round(subTextSize * 1.35);
  const blockGap = 20;

  let cursorY = cardDividerY + 32;
  const positionedSections = sections.map((sec) => {
    const labelStartY = cursorY;
    const subStartY = labelStartY + sec.labelLines.length * labelLineH + 4;
    cursorY = subStartY + sec.subLines.length * subLineH + blockGap;
    return { ...sec, labelStartY, subStartY };
  });

  const minCardHeight = Math.max(260, cursorY - cardTopY + 8);
  const cardHeight = Math.max(240, minCardHeight + cardExtraHeight);
  const cardBottomY = cardTopY + cardHeight;

  const footerLine1Y = cardBottomY + 36;
  const footerLine2Y = footerLine1Y + 16;
  const upiLogoY = footerLine2Y + 14;
  const totalHeight = Math.max(772, upiLogoY + 56);

  const statusApproxHalf = Math.max(24, (d.status?.length || 9) * 3.8);
  const tickOffsetX = 196.5 - statusApproxHalf - 16;

  return (
    <svg
      ref={svgRef}
      width="393"
      height={totalHeight}
      viewBox={`0 0 393 ${totalHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[393px] bg-white"
    >
      <defs>
        <clipPath id="receipt-root-clip">
          <rect width="393" height={totalHeight} fill="white" />
        </clipPath>
        <clipPath id="receipt-avatar-clip">
          <circle cx="196.5" cy="90" r="28" />
        </clipPath>
        <clipPath id="receipt-bank-clip">
          <rect x="34.5" y={cardTopY + 17} width="48" height="30" rx="5" />
        </clipPath>
      </defs>

      <g clipPath="url(#receipt-root-clip)">
        {/* Clean White Background */}
        <rect width="393" height={totalHeight} fill="#FFFFFF" />

        {/* Top Circular Avatar with Grey Border */}
        <circle
          cx="196.5"
          cy="90"
          r="28"
          fill={d.avatarBg || "#C2175B"}
          stroke="#DADCE0"
          strokeWidth="1.5"
        />
        {d.avatarUrl ? (
          <image
            href={d.avatarUrl}
            x="168.5"
            y="62"
            width="56"
            height="56"
            preserveAspectRatio="xMidYMid slice"
            clipPath="url(#receipt-avatar-clip)"
          />
        ) : (
          <text
            x="196.5"
            y="99"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily={FONT}
            fontSize="26"
            fontWeight="400"
          >
            {(d.avatarText || "M").slice(0, 2).toUpperCase()}
          </text>
        )}

        {/* Recipient Title ("From Aryan Sagar") */}
        <text
          x="196.5"
          y="144"
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="16"
          fontWeight="500"
          letterSpacing="-0.1"
        >
          {d.toTitle}
        </text>

        {/* Phone Number under Name ("+91 ••••• •2300") */}
        {hasPhone ? (
          <text
            x="196.5"
            y="165"
            textAnchor="middle"
            fill="#3C4043"
            fontFamily={FONT}
            fontSize="13.5"
            fontWeight="400"
          >
            {d.phone}
          </text>
        ) : null}

        {/* Amount ("₹1,100" or pasted custom Unicode font) */}
        <text
          x="196.5"
          y={amountY}
          textAnchor="middle"
          fill="#1F1F1F"
          fontFamily={FONT}
          letterSpacing="-0.5"
        >
          <tspan fontSize={currencySize} fontWeight="400" dy={-Math.round(priceSize * 0.13)}>
            {d.currency}
          </tspan>
          <tspan fontSize={priceSize} fontWeight="400" dy={Math.round(priceSize * 0.13)} dx="2">
            {d.amount}
          </tspan>
        </text>

        {/* Status Row (Green Tick + "Completed") */}
        <g transform={`translate(${tickOffsetX - 154}, ${statusY - 282})`}>
          <path
            d="M160 284C160.788 284 161.568 283.845 162.296 283.543C163.024 283.242 163.685 282.8 164.243 282.243C164.8 281.685 165.242 281.024 165.543 280.296C165.845 279.568 166 278.788 166 278C166 277.212 165.845 276.432 165.543 275.704C165.242 274.976 164.8 274.315 164.243 273.757C163.685 273.2 163.024 272.758 162.296 272.457C161.568 272.155 160.788 272 160 272C158.409 272 156.883 272.632 155.757 273.757C154.632 274.883 154 276.409 154 278C154 279.591 154.632 281.117 155.757 282.243C156.883 283.368 158.409 284 160 284ZM159.845 280.427L163.179 276.427L162.155 275.573L159.288 279.013L157.805 277.529L156.862 278.471L158.862 280.471L159.378 280.987L159.845 280.427Z"
            fillRule="evenodd"
            clipRule="evenodd"
            fill="#1E8D3E"
          />
        </g>
        <text
          x="204"
          y={statusY}
          textAnchor="middle"
          fill={statusColor}
          fontFamily={FONT}
          fontSize="14"
          fontWeight={statusWeight}
        >
          {d.status}
        </text>

        {/* Center Divider Line */}
        <line
          x1="96"
          y1={dividerY}
          x2="297"
          y2={dividerY}
          stroke="#DADCE0"
          strokeLinecap="round"
        />

        {/* Date & Time */}
        <text
          x="196.5"
          y={dateY}
          textAnchor="middle"
          fill={statusColor}
          fontFamily={FONT}
          fontSize="14"
          fontWeight={statusWeight}
        >
          {d.dateTime}
        </text>

        {/* Main Details Card */}
        <rect
          x="16.5"
          y={cardTopY}
          width="360"
          height={cardHeight}
          rx="16"
          fill="#FFFFFF"
          stroke="#DADCE0"
          strokeWidth="1"
        />

        {/* Card Top Divider */}
        <line x1="16.5" y1={cardDividerY} x2="376.5" y2={cardDividerY} stroke="#DADCE0" />

        {/* Bank Logo Box */}
        <rect
          x="34.5"
          y={cardTopY + 17}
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
            y={cardTopY + 17}
            width="48"
            height="30"
            preserveAspectRatio="xMidYMid meet"
            clipPath="url(#receipt-bank-clip)"
          />
        ) : (
          <text
            x="58.5"
            y={cardTopY + 35.5}
            textAnchor="middle"
            fill="#5F6368"
            fontFamily={FONT}
            fontSize="10"
            fontWeight="600"
          >
            BANK
          </text>
        )}

        {/* Bank Header Text (wraps cleanly if long) */}
        <text
          x="98"
          y={bankLines.length > 1 ? cardTopY + 29 : cardTopY + 37}
          fill="#1F1F1F"
          fontFamily={FONT}
          fontSize="16"
          fontWeight="500"
          letterSpacing="-0.1"
        >
          {bankLines.map((line, i) => (
            <tspan key={i} x="98" dy={i === 0 ? 0 : 19}>
              {line}
            </tspan>
          ))}
        </text>

        {/* Right Down Chevron */}
        <path
          d={`M354 ${cardTopY + 29.5}L352.59 ${cardTopY + 28.09}L348 ${cardTopY + 32.67}L343.41 ${cardTopY + 28.09}L342 ${cardTopY + 29.5}L348 ${cardTopY + 35.5}L354 ${cardTopY + 29.5}Z`}
          fill="#444746"
        />

        {/* Wrapped Transaction Detail Sections */}
        {positionedSections.map((sec, idx) => (
          <g key={idx}>
            <text
              x="34.5"
              y={sec.labelStartY}
              fill="#1F1F1F"
              fontFamily={FONT}
              fontSize={textSize}
              fontWeight="500"
            >
              {sec.labelLines.map((line, i) => (
                <tspan key={i} x="34.5" dy={i === 0 ? 0 : labelLineH}>
                  {line}
                </tspan>
              ))}
            </text>
            <text
              x="34.5"
              y={sec.subStartY}
              fill="#444746"
              fontFamily={FONT}
              fontSize={subTextSize}
              fontWeight="400"
            >
              {sec.subLines.map((line, i) => (
                <tspan key={i} x="34.5" dy={i === 0 ? 0 : subLineH}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}

        {/* Footer Disclaimer */}
        <text
          x="196.5"
          y={footerLine1Y}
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
          y={footerLine2Y}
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
            y={upiLogoY}
            width="58"
            height="42"
            preserveAspectRatio="xMidYMid meet"
          />
        ) : (
          <text
            x="196.5"
            y={upiLogoY + 26}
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

    const vb = svgEl.viewBox.baseVal;
    const w = vb?.width || 393;
    const h = vb?.height || 772;

    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const scale = 3;
      const canvas = document.createElement("canvas");
      canvas.width = w * scale;
      canvas.height = h * scale;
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
        <Field label="Phone under Name" value={form.phone} onChange={(v) => setField("phone", v)} />
        <div className="grid grid-cols-2 gap-2">
          <Field label="Amount (paste any font)" value={form.amount} onChange={(v) => setField("amount", v)} />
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
