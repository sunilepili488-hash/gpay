import { CheckCircle2 } from "lucide-react";
import { demoTxnIdFor, referenceIdFor } from "@/lib/demo/receipt";

// Shown under a shop's own uploaded receipt image, so the app labels the app
// promises are never missing.
export default function ReceiptDemoStrip({ transaction }) {
  return (
    <div className="mt-4 rounded-[14px] border border-[#E0E3E7] bg-[#F7F9FC] px-3 py-3">
      <p className="flex items-center gap-1.5 text-[13px] font-medium text-[#1F1F1F]">
        <CheckCircle2 size={14} className="text-[#137333]" /> Completed ()
      </p>
      <p className="mt-1 text-[11px] text-[#5F6368]">{demoTxnIdFor(transaction)}</p>
      <p className="text-[11px] text-[#5F6368]">Reference {referenceIdFor(transaction)}</p>
      <p className="mt-2 text-[11px] text-[#5F6368]"> RECEIPT – no real payment was made</p>
    </div>
  );
}
