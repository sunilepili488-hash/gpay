// Pay mark: white "P" with an arrow on a blue rounded square.
export default function PayLogo({ size = 96, src = "", className = "" }) {
  if (src) {
    return (
      <img
        src={src}
        alt="Pay logo"
        width={size}
        height={size}
        className={`object-contain ${className}`}
        style={{ width: size, height: size, borderRadius: Math.round(size * 0.24) }}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      role="img"
      aria-label="Pay logo"
      className={className}
    >
      <rect width="96" height="96" rx="24" fill="#0B57D0" />
      <path
        fillRule="evenodd"
        d="M28 22h24a16 16 0 0 1 0 32H38v20H28V22Zm10 10v12h14a6 6 0 0 0 0-12H38Z"
        fill="#FFFFFF"
      />
      <path d="M58 64l16-9v18l-16-9Z" fill="#C2E7FF" />
    </svg>
  );
}
