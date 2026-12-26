import { useMemo, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import {
  fileToPriceReceiptDataUrl,
  readPriceReceiptAssets,
  removeTransactionReceiptAsset,
  saveTransactionReceiptAsset,
  transactionReceiptAssetKey,
} from "@/lib/demo/priceReceiptAssets";
import { demoToast } from "@/lib/demo/toast";

function formatTransactionDate(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}

export default function PriceReceiptAssets() {
  const { transactions, contacts } = useDemo();
  const [contactId, setContactId] = useState(contacts[0]?.id || "");
  const [selectedTransactionId, setSelectedTransactionId] = useState("");
  const [assets, setAssets] = useState(() => readPriceReceiptAssets());
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const people = useMemo(() => {
    const ids = [...new Set(transactions.filter((t) => t.type !== "bill").map((t) => t.contactId))];
    return ids.map((id) => contacts.find((c) => c.id === id) || { id, name: "Unknown person" });
  }, [transactions, contacts]);

  const personTransactions = useMemo(() => transactions
    .filter((t) => t.contactId === contactId && t.type !== "bill")
    .slice()
    .sort((a, b) => new Date(b.dateISO || 0).getTime() - new Date(a.dateISO || 0).getTime()),
  [transactions, contactId]);

  const selectedTransaction = personTransactions.find((t) => t.id === selectedTransactionId);
  const key = selectedTransaction ? transactionReceiptAssetKey(selectedTransaction.id) : "";
  const current = key ? assets[key]?.dataUrl || "" : "";

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !selectedTransaction) return;
    try {
      setError("");
      const dataUrl = await fileToPriceReceiptDataUrl(file);
      if (!saveTransactionReceiptAsset(selectedTransaction.id, dataUrl, file.name)) {
        throw new Error("Browser storage is full. Use a smaller image.");
      }
      setAssets(readPriceReceiptAssets());
      demoToast("Image saved for this exact demo transaction");
    } catch (err) {
      setError(err.message || "Could not save image.");
    }
  };

  const handleRemove = () => {
    if (!selectedTransaction) return;
    removeTransactionReceiptAsset(selectedTransaction.id);
    setAssets(readPriceReceiptAssets());
    demoToast("This transaction image was removed");
  };

  return (
    <section className="mt-7 rounded-[16px] border border-[#DADCE0] p-4">
      <h2 className="text-[16px] font-semibold text-[#1F1F1F]">Individual transaction receipt image (DEMO)</h2>
      <p className="mt-1 text-[13px] leading-snug text-[#5F6368]">
        Choose a person, then select the exact transaction by amount and date/time. Each transaction has its own image or SVG, even when two transactions have the same amount. The receipt always keeps its visible DEMO label.
      </p>

      <label className="mt-4 block text-[13px] font-medium text-[#444746]">Select person</label>
      <select value={contactId} onChange={(e) => { setContactId(e.target.value); setSelectedTransactionId(""); setError(""); }} className="mt-1 h-11 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-3 text-[14px] text-[#1F1F1F]">
        {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
      </select>

      <label className="mt-4 block text-[13px] font-medium text-[#444746]">Select exact transaction</label>
      <select value={selectedTransactionId} onChange={(e) => { setSelectedTransactionId(e.target.value); setError(""); }} className="mt-1 h-11 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-3 text-[14px] text-[#1F1F1F]">
        <option value="">Choose transaction</option>
        {personTransactions.map((tx) => (
          <option key={tx.id} value={tx.id}>{`₹${tx.amount} • ${formatTransactionDate(tx.dateISO)} • ${tx.direction === "in" ? "Received" : "Paid"}`}</option>
        ))}
      </select>

      {!personTransactions.length && <p className="mt-2 text-[12px] text-[#5F6368]">No demo transactions found for this person yet. Add a demo transaction first.</p>}
      {selectedTransaction && (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="press flex h-10 items-center gap-2 rounded-[10px] bg-[#0B57D0] px-4 text-[13px] font-medium text-white">
              <Upload size={16} /> {current ? "Replace image / SVG" : "Upload image / SVG"}
            </button>
            {current && <button type="button" onClick={handleRemove} className="press flex h-10 items-center gap-2 rounded-[10px] border border-[#C4C7C5] px-3 text-[13px] text-[#B3261E]"><Trash2 size={15} /> Remove</button>}
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" className="hidden" onChange={handleUpload} />
          </div>
          {error && <p className="mt-2 text-[12px] text-[#B3261E]">{error}</p>}
          {current ? <img src={current} alt="Selected demo receipt artwork" className="mt-3 max-h-64 w-full rounded-[10px] border border-[#DADCE0] object-contain" /> : <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#F4F7FC] p-3 text-[12px] text-[#5F6368]"><ImagePlus size={17} /> No image assigned to this exact transaction.</div>}
          <p className="mt-2 text-[11px] leading-snug text-[#5F6368]">This image is saved only for this transaction ID. Another ₹100 transaction can have a completely different image.</p>
        </>
      )}
    </section>
  );
}
