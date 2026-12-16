// Deterministic fake QR block used by the "my QR" sheet. Not a real code.
export default function FakeQr({ size = 180 }) {
  const cells = [];
  for (let y = 0; y < 21; y += 1) {
    for (let x = 0; x < 21; x += 1) {
      const inFinder =
        (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      if (inFinder) continue;
      if ((x * 7 + y * 13 + ((x * y) % 5)) % 3 === 0) cells.push([x, y]);
    }
  }

  const finders = [
    [0, 0],
    [14, 0],
    [0, 14],
  ];

  return (
    <svg width={size} height={size} viewBox="0 0 21 21" role="img" aria-label="QR code">
      <rect width="21" height="21" fill="#FFFFFF" />
      {cells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1F1F1F" />
      ))}
      {finders.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="7" height="7" fill="none" stroke="#1F1F1F" strokeWidth="1" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#1F1F1F" />
        </g>
      ))}
    </svg>
  );
}
