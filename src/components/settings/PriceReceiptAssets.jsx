import { useMemo, useRef, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import {
  fileToPriceReceiptDataUrl,
  getPriceReceiptAsset,
  priceReceiptAssetKey,
  readPriceReceiptAssets,
  removePriceReceiptAsset,
  savePriceReceiptAsset,
} from "@/lib/demo/priceReceiptAssets";
import { demoToast } from "@/lib/demo/toast";

export default function PriceReceiptAssets() {
  const { transactions, contacts } = useDemo();
  const [contactId, setContactId] = useState(contacts[0]?.id || "");
  const [selectedAmount, setSelectedAmount] = useState("");
  const [assets, setAssets] = useState(() => readPriceReceiptAssets());
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const people = useMemo(() => {
    const ids = [...new Set(transactions.filter((t) => t.type !== "bill").map((t) => t.contactId))];
    return ids.map((id) => contacts.find((c) => c.id === id) || { id, name: "Unknown person" });
  }, [transactions, contacts]);

  const amounts = useMemo(() => {
    const found = new Map();
    transactions
      .filter((t) => t.contactId === contactId && t.type !== "bill")
      .forEach((t) => {
        const amount = Math.round(Number(t.amount) * 100) / 100;
        if (amount > 0) found.set(amount.toFixed(2), amount);
      });
    return [...found.values()].sort((a, b) => a - b);
  }, [transactions, contactId]);

  const key = selectedAmount ? priceReceiptAssetKey(contactId, selectedAmount) : "";
  const current = key ? assets[key]?.dataUrl || "" : "";

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !contactId || !selectedAmount) return;
    try {
      setError("");
      const dataUrl = await fileToPriceReceiptDataUrl(file);
      if (!savePriceReceiptAsset(contactId, selectedAmount, dataUrl, file.name)) {
        throw new Error("Browser storage is full. Use a smaller image.");
      }
      setAssets(readPriceReceiptAssets());
      demoToast("Image saved for this person and amount");
    } catch (err) {
      setError(err.message || "Could not save image.");
    }
  };

  const handleRemove = () => {
    removePriceReceiptAsset(contactId, selectedAmount);
    setAssets(readPriceReceiptAssets());
    demoToast("Amount image removed");
  };

  return (
    <section className="mt-7 rounded-[16px] border border-[#DADCE0] p-4">
      <h2 className="text-[16px] font-semibold text-[#1F1F1F]">Price-wise receipt image (DEMO)</h2>
      <p className="mt-1 text-[13px] leading-snug text-[#5F6368]">
        Select a person, then an amount, and attach a sample image or SVG. The same person + amount combination uses this image on its demo receipt. The DEMO label remains visible.
      </p>

      <label className="mt-4 block text-[13px] font-medium text-[#444746]">Select person</label>
      <select value={contactId} onChange={(e) => { setContactId(e.target.value); setSelectedAmount(""); setError(""); }} className="mt-1 h-11 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-3 text-[14px] text-[#1F1F1F]">
        {people.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
      </select>

      <label className="mt-4 block text-[13px] font-medium text-[#444746]">Select transaction amount</label>
      <select value={selectedAmount} onChange={(e) => { setSelectedAmount(e.target.value); setError(""); }} className="mt-1 h-11 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-3 text-[14px] text-[#1F1F1F]">
        <option value="">Choose amount</option>
        {amounts.map((amount) => <option key={amount} value={amount}>{`₹${amount}`}</option>)}
      </select>

      {!amounts.length && <p className="mt-2 text-[12px] text-[#B3261E]">No transactions found for this person yet. Add a demo transaction first.</p>}
      {selectedAmount && (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <button type="button" onClick={() => inputRef.current?.click()} className="press flex h-10 items-center gap-2 rounded-[10px] bg-[#0B57D0] px-4 text-[13px] font-medium text-white">
              <Upload size={16} /> {current ? "Replace image / SVG" : "Upload image / SVG"}
            </button>
            {current && <button type="button" onClick={handleRemove} className="press flex h-10 items-center gap-2 rounded-[10px] border border-[#C4C7C5] px-3 text-[13px] text-[#B3261E]"><Trash2 size={15} /> Remove</button>}
            <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" className="hidden" onChange={handleUpload} />
          </div>
          {error && <p className="mt-2 text-[12px] text-[#B3261E]">{error}</p>}
          {current ? <img src={current} alt="Selected demo receipt artwork" className="mt-3 max-h-64 w-full rounded-[10px] border border-[#DADCE0] object-contain" /> : <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-[#F4F7FC] p-3 text-[12px] text-[#5F6368]"><ImagePlus size={17} /> No custom image assigned to this amount.</div>}
          <p className="mt-2 text-[11px] leading-snug text-[#5F6368]">This assignment applies to every demo transaction for this same person and exact amount. If that person has two ₹100 entries, both use the same assigned image.</p>
        </>
      )}
    </section>
  );
}
