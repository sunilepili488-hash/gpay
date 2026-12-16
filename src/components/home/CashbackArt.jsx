// Original flat illustration: a person in a green tee holding a phone with a
// blue tick and a game controller, with floating coins and sparkles.
export default function CashbackArt({ className = "" }) {
  return (
    <svg
      viewBox="0 0 200 190"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <circle cx="122" cy="100" r="74" fill="#FFFFFF" fillOpacity="0.35" />

      {/* coins */}
      <circle cx="44" cy="50" r="13" fill="#FFC857" />
      <circle cx="44" cy="52" r="8" fill="#FFE3A8" />
      <circle cx="170" cy="38" r="10" fill="#FFC857" />
      <circle cx="170" cy="42" r="6" fill="#FFE3A8" />
      <circle cx="180" cy="104" r="7" fill="#FFC857" />
      <circle cx="26" cy="120" r="9" fill="#FFC857" />
      <circle cx="26" cy="120" r="5.5" fill="#FFE3A8" />

      {/* sparkles */}
      <path d="M74 30l2.6 7.4L84 40l-7.4 2.6L74 50l-2.6-7.4L64 40l7.4-2.6L74 34Z" fill="#FFFFFF" />
      <path
        d="M152 142l1.8 5.2 5.2 1.8-5.2 1.8-1.8 5.2-1.8-5.2-5.2-1.8 5.2-1.8 1.8-5.2Z"
        fill="#FFFFFF"
      />

      {/* coins */}
      <circle cx="44" cy="50" r="13" fill="#FFC857" />
      <circle cx="44" cy="50" r="8" fill="#FFE3A8" />
      <circle cx="168" cy="40" r="10" fill="#FFC857" />
      <circle cx="168" cy="40" r="6" fill="#FFE3A8" />
      <circle cx="176" cy="104" r="7" fill="#FFC857" />
      <circle cx="30" cy="116" r="9" fill="#FFC857" />
      <circle cx="30" cy="116" r="5.5" fill="#FFE3A8" />

      {/* body */}
      <path d="M94 190c0-36 21-58 50-58s50 22 50 58H94Z" fill="#1E8E3E" />
      {/* neck */}
      <path d="M133 126h22v16c0 6-5 11-11 11s-11-5-11-11v-16Z" fill="#E8B08C" />
      {/* head */}
      <circle cx="144" cy="102" r="24" fill="#F3C4A0" />
      {/* hair */}
      <path d="M120 100c0-16 11-26 24-26s24 10 24 26c-4-8-12-12-24-12s-20 4-24 12Z" fill="#3B2A22" />
      {/* raised arm + phone */}
      <path d="M118 190c-15-13-23-31-21-49" stroke="#F3C4A0" strokeWidth="13" strokeLinecap="round" />
      <rect x="80" y="102" width="28" height="44" rx="7" fill="#FFFFFF" stroke="#C4C7C5" strokeWidth="2" />
      <path
        d="M88 124l5 5 9-11"
        stroke="#0B57D0"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* controller arm */}
      <path d="M176 170c9-2 15-8 17-16" stroke="#F3C4A0" strokeWidth="13" strokeLinecap="round" />
      <rect x="170" y="128" width="30" height="18" rx="9" fill="#37474F" />
      <circle cx="179" cy="137" r="3" fill="#90A4AE" />
      <circle cx="190" cy="137" r="3" fill="#90A4AE" />
    </svg>
  );
}
