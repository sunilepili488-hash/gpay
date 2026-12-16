export default function Avatar({
  contact,
  size = 48,
  letterSize,
  className = "",
  rounded = "full",
  style = {},
}) {
  const name = contact?.name || "?";
  const initial = (contact?.initial || name.trim().charAt(0) || "?").toUpperCase();
  const radius = rounded === "full" ? "rounded-full" : "rounded-[16px]";
  const fontSize = letterSize ? Math.min(size - 4, Math.max(10, letterSize)) : Math.round(size * 0.42);

  if (contact?.photo) {
    return (
      <img
        src={contact.photo}
        alt=""
        className={`shrink-0 object-cover ${radius} ${className}`}
        style={{ width: size, height: size, ...style }}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden font-medium text-white ${radius} ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: contact?.color || "#5F6368",
        fontSize,
        lineHeight: 1,
        ...style,
      }}
    >
      {initial}
    </span>
  );
}
