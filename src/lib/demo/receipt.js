// Stable demo receipt identifiers. Custom transactions store their own ids at
// creation time; seeded ones fall back to a deterministic hash of the record id.

function digitsFromId(id) {
  let hash = 7;
  for (const char of String(id)) hash = (hash * 31 + char.charCodeAt(0)) % 10000000000;
  return String(hash).padStart(10, "0");
}

function referenceFromId(id) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let hash = 11;
  let out = "";
  for (let i = 0; i < 12; i += 1) {
    hash = (hash * 37 + i * 17 + String(id).charCodeAt(i % String(id).length)) % 99991;
    out += alphabet[hash % alphabet.length];
  }
  return out;
}

export function makeDemoTxnId() {
  return `-${digitsFromId(Date.now().toString(36) + Math.random().toString(36).slice(2, 7))}`;
}

export function makeReferenceId() {
  return referenceFromId(`${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`);
}

export function demoTxnIdFor(transaction) {
  if (transaction?.demoTxnId) return transaction.demoTxnId;
  return `-${digitsFromId(transaction?.id)}`;
}

export function referenceIdFor(transaction) {
  if (transaction?.referenceId) return transaction.referenceId;
  return referenceFromId(transaction?.id);
}

// A transaction's own rows win; otherwise the global rows apply.
export function extraRowsFor(transaction, receipt) {
  if (Array.isArray(transaction?.extraRows) && transaction.extraRows.length) {
    return transaction.extraRows.filter((row) => row && (row.label || row.value));
  }
  return (receipt?.extraRows || []).filter((row) => row && (row.label || row.value));
}

// The status wording must always keep the word "".
export function hasDemoWord(text) {
  return /demo/i.test(String(text || ""));
}
