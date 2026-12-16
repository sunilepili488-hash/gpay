// Parsing helpers for the bulk demo-transaction tools.

const TYPES = { person: "person", shop: "shop", bill: "bill", recharge: "recharge" };

function pad(value) {
  return String(value).padStart(2, "0");
}

export function isoFromParts(y, m, d, hh = 12, mm = 0) {
  return `${y}-${pad(m)}-${pad(d)}T${pad(hh)}:${pad(mm)}:00+05:30`;
}

export function dateToUTC(value) {
  const [y, m, d] = String(value || "").split("-").map(Number);
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d);
}

export function slugify(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// "Name, Amount, DD/MM/YYYY, Paid|Received[, type]" — one per line.
export function parseBulkLines(text) {
  const rows = [];
  String(text || "")
    .split("\n")
    .forEach((raw, index) => {
      const line = raw.trim();
      if (!line) return;
      const parts = line.split(",").map((part) => part.trim());
      const [name, amountRaw, dateRaw, directionRaw, typeRaw] = parts;
      const errors = [];

      if (!name) errors.push("Name is missing");

      const amount = Number(String(amountRaw || "").replace(/[₹,\s]/g, ""));
      if (!Number.isFinite(amount) || amount <= 0) errors.push("Amount must be a number");

      const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dateRaw || "");
      if (!match) errors.push("Date must be DD/MM/YYYY");

      const dirText = String(directionRaw || "").toLowerCase();
      const direction = dirText.startsWith("rec") ? "in" : dirText.startsWith("pa") ? "out" : null;
      if (!direction) errors.push("Direction must be Paid or Received");

      const type = TYPES[String(typeRaw || "").toLowerCase()] || "person";

      rows.push({
        line: index + 1,
        name: name || "",
        amount: Number.isFinite(amount) ? amount : 0,
        direction: direction || "out",
        type,
        dateISO: match
          ? isoFromParts(Number(match[3]), Number(match[2]), Number(match[1]))
          : "",
        errors,
      });
    });
  return rows;
}

function randomInt(min, max) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  return lo + Math.floor(Math.random() * (hi - lo + 1));
}

export function buildQuickList({
  count,
  names,
  amountMode,
  fixed,
  min,
  max,
  direction,
  type,
  from,
  to,
  timeFrom,
  timeTo,
}) {
  const total = Math.max(1, Math.min(200, Math.round(Number(count) || 1)));
  const nameList = String(names || "")
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);
  const start = dateToUTC(from);
  const end = dateToUTC(to);
  const spanDays = Number.isFinite(start) && Number.isFinite(end) ? Math.max(0, Math.round((end - start) / 86400000)) : 0;
  const lo = Math.min(Number(min) || 0, Number(max) || 0);
  const hi = Math.max(Number(min) || 0, Number(max) || 0);

  const list = [];
  for (let index = 0; index < total; index += 1) {
    const name = nameList.length ? nameList[index % nameList.length] : "contact";
    const amount =
      amountMode === "random"
        ? Math.round((lo + Math.random() * (hi - lo)) * 100) / 100
        : Math.round((Number(fixed) || 1) * 100) / 100;

    const dir =
      direction === "mixed" ? (Math.random() < 0.5 ? "in" : "out") : direction;

    const offset = total === 1 ? 0 : Math.round((spanDays * index) / (total - 1));
    const day = new Date((Number.isFinite(start) ? start : Date.now()) + offset * 86400000);
    const dateISO = isoFromParts(
      day.getUTCFullYear(),
      day.getUTCMonth() + 1,
      day.getUTCDate(),
      randomInt(Number(timeFrom) || 9, Number(timeTo) || 21),
      randomInt(0, 59)
    );

    list.push({ name, amount, direction: dir, type, dateISO, errors: [] });
  }
  return list;
}
