
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import html2canvas from "html2canvas";
import { Download, MoreVertical, ImageUp, Trash2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import ReceiptActions from "@/components/receipt/ReceiptActions";
import ReceiptHeader from "@/components/receipt/ReceiptHeader";
import ReceiptDetails from "@/components/receipt/ReceiptDetails";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/receipt/$id")({
  head: () => ({ meta: [{ title: "Demo Receipt" }] }),
  component: ReceiptPage,
});

function ReceiptPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const {
    transactions,
    contacts,
    hydrated,
    updateTransaction,
  } = useDemo();

  const { layout } = useCustomize();
  const receipt = layout.receipt;

  const [expanded, setExpanded] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [uploading, setUploading] = useState(false);

  const captureRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const node = document.scrollingElement || document.documentElement;
      setScrolled((node?.scrollTop || window.scrollY || 0) > 8);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    measure();

    return () => {
      window.removeEventListener("scroll", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const transaction = transactions.find((t) => t.id === id);

  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] bg-white">
        <div className="px-2 pt-2">
          <BackButton fallback="/transactions" />
        </div>
        <p className="mt-16 text-center text-[15px] text-[#5F6368]">
          Loading receipt...
        </p>
      </div>
    );
  }

  if (!transaction) {
    return (
      <div className="min-h-[100dvh] bg-white">
        <div className="px-2 pt-2">
          <BackButton fallback="/transactions" />
        </div>

        <div className="mt-16 flex flex-col items-center px-8 text-center">
          <p className="text-[18px] text-[#1F1F1F]">
            This receipt is no longer available
          </p>

          <button
            type="button"
            onClick={() => navigate({ to: "/transactions" })}
            className="press mt-6 h-11 rounded-[12px] bg-[#0B57D0] px-6 text-[15px] font-medium text-white"
          >
            Back to transactions
          </button>
        </div>
      </div>
    );
  }

  const contact = findContact(contacts, transaction.contactId);

  // Priority: image assigned to this exact transaction.
  const receiptImage =
    transaction.receiptImage ||
    contact.receiptImage ||
    receipt.image;

  const handleImageUpload = (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
    event.target.value = "";

    if (!file) return;

    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");

    const isRaster = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ].includes(file.type);

    if (!isSvg && !isRaster) {
      demoToast("Choose PNG, JPG, WEBP or SVG");
      return;
    }

    // Limit image size to 2 MB to protect local storage.
    if (file.size > 2 * 1024 * 1024) {
      demoToast("Image must be smaller than 2 MB");
      return;
    }

    setUploading(true);

    const reader = new FileReader();

    reader.onload = () => {
      const dataUrl = reader.result;

      if (typeof dataUrl !== "string") {
        demoToast("Could not read image");
        setUploading(false);
        return;
      }

      try {
        // Save against this transaction ID only.
        updateTransaction(id, {
          receiptImage: dataUrl,
        });

        demoToast("Image saved for this transaction");
      } catch {
        demoToast("Could not save image");
      }

      setUploading(false);
    };

    reader.onerror = () => {
      demoToast("Could not read image");
      setUploading(false);
    };

    reader.readAsDataURL(file);
  };

  const removeTransactionImage = () => {
    updateTransaction(id, {
      receiptImage: null,
    });

    demoToast("Transaction image removed");
  };

  const download = async () => {
    try {
      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `demo-receipt-${transaction.id}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      demoToast("Could not export this receipt");
    }
  };

  return (
    <div
      className="min-h-[100dvh] bg-white"
      style={{ paddingBottom: receipt.actionHeight + 72 }}
    >
      {/* Fixed header */}
      <div className="fixed inset-x-0 top-0 z-[100] mx-auto w-full max-w-[430px]">
        <div
          className={`flex h-14 w-full items-center justify-between px-3 transition-[background-color,box-shadow] duration-200 ${
            scrolled
              ? "bg-[#EEF1F6] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              : "bg-white shadow-none"
          }`}
        >
          <BackButton fallback="/transactions" />

          <div className="flex items-center">
            <button
              type="button"
              aria-label="Download demo receipt"
              onClick={download}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <Download size={22} className="text-[#1F1F1F]" />
            </button>

            <button
              type="button"
              aria-label="More options"
              onClick={() => demoToast("Demo receipt")}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <MoreVertical size={22} className="text-[#1F1F1F]" />
            </button>
          </div>
        </div>
      </div>

      <div className="h-14" aria-hidden="true" />

      {/* Receipt */}
      <div ref={captureRef} className="bg-white px-4 pb-6 pt-2">
        {/* Always visible DEMO identification */}
        <div className="mb-3 flex justify-center">
          <span className="rounded-md border border-[#B3261E] bg-[#FCE8E6] px-3 py-1 text-[12px] font-bold tracking-[0.18em] text-[#B3261E]">
            DEMO
          </span>
        </div>

        {receiptImage ? (
          <img
            src={receiptImage}
            alt="Demo receipt design"
            className="mx-auto block h-auto w-full object-contain"
          />
        ) : (
          <>
            <ReceiptHeader
              transaction={transaction}
              contact={contact}
              receipt={receipt}
            />

            <ReceiptDetails
              transaction={transaction}
              contact={contact}
              receipt={receipt}
              expanded={expanded}
              onToggle={() => setExpanded((value) => !value)}
            />

            <p className="mt-6 text-center text-[13px] font-medium text-[#5F6368]">
              No real payment was made
            </p>
          </>
        )}
      </div>

      {/* Individual transaction image controls */}
      <div className="mx-4 mb-5 rounded-xl border border-[#DADCE0] bg-white p-4">
        <p className="text-[14px] font-semibold text-[#202124]">
          This transaction's demo image
        </p>

        <p className="mt-1 text-[12px] text-[#5F6368]">
          Transaction ID: {transaction.id}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
          onChange={handleImageUpload}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="press mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E8F0FE] px-4 text-[14px] font-semibold text-[#0B57D0] disabled:opacity-50"
        >
          <ImageUp size={18} />
          {uploading
            ? "Uploading..."
            : transaction.receiptImage
              ? "Replace this transaction's image"
              : "Upload image or SVG"}
        </button>

        {transaction.receiptImage && (
          <button
            type="button"
            onClick={removeTransactionImage}
            className="press mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-[#DADCE0] text-[13px] font-medium text-[#B3261E]"
          >
            <Trash2 size={16} />
            Remove assigned image
          </button>
        )}

        <p className="mt-3 text-[11px] leading-relaxed text-[#5F6368]">
          This image is saved separately for this demo transaction.
          The DEMO label remains visible on the receipt.
          Maximum upload size: 2 MB.
        </p>
      </div>

      <ReceiptActions transaction={transaction} contact={contact} />
    </div>
  );
}
