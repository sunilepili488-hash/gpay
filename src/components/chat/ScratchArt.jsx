// Original illustration: a tilted blue scratch card with sparkles and tickets.
export default function ScratchArt() {
  return (
    <svg viewBox="0 0 220 96" className="w-full" role="img" aria-label="Scratch card illustration">
      <rect x="0" y="0" width="220" height="96" rx="14" fill="#E8F0FE" />
      <g transform="rotate(-8 110 48)">
        <rect x="58" y="14" width="104" height="68" rx="12" fill="#2C6BE0" />
        <circle cx="110" cy="48" r="17" fill="#F5F9FF" opacity="0.95" />
        <circle cx="110" cy="48" r="17" fill="none" stroke="#C2E7FF" strokeWidth="2" />
        <path d="M86 26h6M89 23v6M130 66h6M133 63v6" stroke="#C2E7FF" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M124 24l1.6 3.6 3.6 1.6-3.6 1.6L124 34l-1.6-3.2-3.6-1.6 3.6-1.6L124 24Z" fill="#FFFFFF" />
        <path d="M92 60l1.4 3 3 1.4-3 1.4L92 69l-1.4-3.2-3-1.4 3-1.4L92 60Z" fill="#C2E7FF" />
      </g>
      <g transform="rotate(18 52 66)">
        <rect x="34" y="52" width="34" height="22" rx="5" fill="#FBBC04" />
        <rect x="30" y="58" width="34" height="22" rx="5" fill="#EA4335" opacity="0.92" />
      </g>
      <g transform="rotate(-16 172 40)">
        <rect x="156" y="20" width="32" height="20" rx="5" fill="#F06292" />
        <rect x="160" y="30" width="32" height="20" rx="5" fill="#7E57C2" opacity="0.85" />
      </g>
    </svg>
  );
}
