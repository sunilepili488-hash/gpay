// Small formatting helpers. Everything is deterministic (fixed locale + IST clock)
// so server render and client render always match.

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

// Seed dates are written as IST ISO strings ("2026-12-09T18:42:00+05:30"),
// so reading the string parts keeps every label timezone-safe.
export function parseISO(iso) {
  const [datePart, timePart = "00:00:00"] = String(iso || "").split("T");
  const [y, m, day] = datePart.split("-").map(Number);
  const [hh, mm] = timePart.split(":").map(Number);
  return { y, m, day, hh: hh || 0, mm: mm || 0 };
}

export function monthName(m) {
  return MONTHS[m - 1] || "";
}

export function dateLabel(iso) {
  const { day, m } = parseISO(iso);
  return `${day} ${monthName(m)}`;
}

export function shortDateLabel(iso) {
  const { day, m } = parseISO(iso);
  return `${day} ${MONTHS_SHORT[m - 1]}`;
}

export function dateTimeLabel(iso) {
  const { day, m, y, hh, mm } = parseISO(iso);
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh < 12 ? "am" : "pm";
  return `${day} ${MONTHS_SHORT[m - 1]} ${y}, ${hour12}:${String(mm).padStart(2, "0")} ${ampm}`;
}

// "28 March 2025, 11:30am" — used on the payment success screen.
export function longDateTimeLabel(iso) {
  const { day, m, y, hh, mm } = parseISO(iso);
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh < 12 ? "am" : "pm";
  return `${day} ${monthName(m)} ${y}, ${hour12}:${String(mm).padStart(2, "0")}${ampm}`;
}

export function chatTimeLabel(iso) {
  const { day, m, hh, mm } = parseISO(iso);
  const hour12 = hh % 12 === 0 ? 12 : hh % 12;
  const ampm = hh < 12 ? "am" : "pm";
  return `${day} ${MONTHS_SHORT[m - 1]}, ${hour12}:${String(mm).padStart(2, "0")} ${ampm}`;
}

export function inr(value) {
  const n = Number(value) || 0;
  const text = Number.isInteger(n)
    ? n.toLocaleString("en-IN")
    : n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `₹${text}`;
}

// Formats a typed amount string ("3000.5") with Indian grouping, keeping decimals as typed.
export function typedAmountLabel(value) {
  if (!value) return "0";
  const [whole, decimals] = String(value).split(".");
  const grouped = Number(whole || "0").toLocaleString("en-IN");
  return decimals === undefined ? grouped : `${grouped}.${decimals}`;
}

export function twoDecimals(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function signedInr(value) {
  const n = Number(value) || 0;
  return `${n >= 0 ? "+ " : "− "}${inr(Math.abs(n))}`;
}

// "Now" written as an IST ISO string, so new demo payments sort with the seed data.
export function nowISO() {
  const shifted = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return shifted.toISOString().replace("Z", "+05:30");
}

export function monthKey(iso) {
  const { y, m } = parseISO(iso);
  return `${y}-${String(m).padStart(2, "0")}`;
}

// Groups transactions into month buckets (newest month first) with a net total.
export function groupByMonth(transactions) {
  const buckets = new Map();
  [...transactions]
    .sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)))
    .forEach((t) => {
      const key = monthKey(t.dateISO);
      if (!buckets.has(key)) {
        const { y, m } = parseISO(t.dateISO);
        buckets.set(key, { key, year: y, month: monthName(m), net: 0, items: [] });
      }
      const bucket = buckets.get(key);
      bucket.net += t.direction === "in" ? Number(t.amount) : -Number(t.amount);
      bucket.items.push(t);
    });
  return [...buckets.values()];
}
