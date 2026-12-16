// Original Pay mark: blue rounded square, white "P" and a small arrow.
export default function PayBrandLogo({ size = 96, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Pay logo"
      className={className}
    >
      <rect width="96" height="96" rx="26" fill="#0B57D0" />
      <path
        d="M29 70V27h18.6c9.7 0 16 5.8 16 14.7 0 9-6.3 14.9-16 14.9H39.6V70H29Z"
        fill="#FFFFFF"
      />
      <path d="M39.6 47.6h7.5c3.7 0 6-2 6-5s-2.3-5-6-5h-7.5v10Z" fill="#0B57D0" />
      <path d="M57 59.5 70 47.5" stroke="#FFFFFF" strokeWidth="6.5" strokeLinecap="round" />
      <path
        d="M63.5 46.5H71v7.5"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
