import { MoreVertical, Sparkles } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";

// Original landscape illustration: sky, mountains, lake and a person sitting on
// a rock with a phone.
function MoneyArt() {
  return (
    <svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
      <defs>
        <linearGradient id="moneySky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFE7C2" />
          <stop offset="60%" stopColor="#FFF4E2" />
          <stop offset="100%" stopColor="#F6E7D3" />
        </linearGradient>
        <linearGradient id="moneyLake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#BFD8E8" />
          <stop offset="100%" stopColor="#93B9CF" />
        </linearGradient>
      </defs>
      <rect width="400" height="200" fill="url(#moneySky)" />
      <circle cx="318" cy="46" r="20" fill="#FFD48A" opacity="0.85" />
      <path d="M0 96 L64 40 L128 96 Z" fill="#9DB7A6" opacity="0.85" />
      <path d="M84 100 L156 34 L228 100 Z" fill="#7E9C8C" />
      <path d="M170 102 L246 52 L322 102 Z" fill="#9DB7A6" opacity="0.9" />
      <path d="M270 100 L340 44 L400 100 Z" fill="#6F8E7F" />
      <path d="M0 100 H400 V200 H0 Z" fill="url(#moneyLake)" />
      <path d="M0 100 C70 92 120 108 190 100 C260 92 320 108 400 100 V112 H0 Z" fill="#F6E7D3" opacity="0.9" />
      <g opacity="0.35">
        <path d="M40 132 H120" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M150 148 H230" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <path d="M250 130 H330" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M250 172 C266 158 292 158 306 172 C300 182 258 182 250 172 Z" fill="#7A7268" />
      <g>
        <circle cx="278" cy="140" r="9" fill="#4A3B32" />
        <path d="M270 150 C276 146 284 146 288 151 L292 172 H266 Z" fill="#2F6E5B" />
        <path d="M286 156 L302 150" stroke="#2F6E5B" strokeWidth="6" strokeLinecap="round" />
        <rect x="300" y="146" width="8" height="12" rx="2" fill="#2A2A2A" />
        <path d="M270 168 L264 178" stroke="#3B4A55" strokeWidth="6" strokeLinecap="round" />
      </g>
    </svg>
  );
}

export default function MoneyBanner() {
  const { layout } = useCustomize();
  const money = layout.money;

  return (
    <section
      className="relative w-full overflow-hidden bg-[#FFF4E2]"
      style={{ height: money.bannerHeight }}
    >
      {money.bannerImage ? (
        <img src={money.bannerImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
      ) : (
        <div className="absolute inset-0">
          <MoneyArt />
        </div>
      )}

      <button
        type="button"
        aria-label="More options"
        className="press absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-full"
      >
        <MoreVertical size={22} className="text-white drop-shadow" />
      </button>

      <h1
        className="absolute bottom-3 left-4 leading-none text-[#1F1F1F]"
        style={{
          fontSize: money.bannerTitleSize,
          fontFamily: fontStack(layout.fonts.body),
          transform: `translateY(${money.bannerTitleY}px)`,
        }}
      >
        {money.bannerTitle}
      </h1>

      <Sparkles size={20} className="absolute bottom-4 right-4 text-white drop-shadow" />
    </section>
  );
}
