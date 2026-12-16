
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import html2canvas from "html2canvas";
import { Download, MoreVertical, ImagePlus, Trash2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import ReceiptActions from "@/components/receipt/ReceiptActions";
import ReceiptHeader from "@/components/receipt/ReceiptHeader";
import ReceiptDetails from "@/components/receipt/ReceiptDetails";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

const STORAGE_PREFIX = "transaction-receipt-image-";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export const Route = createFileRoute("/receipt/$id")({
  head: () => ({ meta: [{ title: "Pay – Receipt" }] }),
  component: ReceiptPage,
});

function ReceiptPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { transactions, contacts, hydrated } = useDemo();
  const { layout } = useCustomize();
  const receipt = layout.receipt;

  const [expanded, setExpanded] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [customImage, setCustomImage] = useState(null);
  const [uploading, setUploading] = useState(false);

  const captureRef = useRef(null);
  const fileInputRef = useRef(null);

  const transaction = transactions.find((t) => t.id === id);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PREFIX + id);
      setCustomImage(saved || null);
    } catch {
      setCustomImage(null);
    }
  }, [id]);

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

  const uploadTransactionImage = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");

    if (!file.type.startsWith("image/") && !isSvg) {
      demoToast("Please select an image or SVG file");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      demoToast("Image must be smaller than 2 MB");
      return;
    }

    setUploading(true);

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const result = reader.result;

        if (typeof result !== "string") {
          throw new Error("Invalid image");
        }

        localStorage.setItem(STORAGE_PREFIX + id, result);
        setCustomImage(result);
        demoToast("Transaction image saved");
      } catch {
        demoToast("Could not save image. Storage may be full.");
      } finally {
        setUploading(false);
      }
    };

    reader.onerror = () => {
      setUploading(false);
      demoToast("Could not read image");
    };

    reader.readAsDataURL(file);
  };

  const removeTransactionImage = () => {
    try {
      localStorage.removeItem(STORAGE_PREFIX + id);
      setCustomImage(null);
      demoToast("Transaction image removed");
    } catch {
      demoToast("Could not remove image");
    }
  };

  if (!hydrated) {
    return (
      <div className="min-h-[100dvh] bg-white">
        <div className="px-2 pt-2">
          <BackButton fallback="/transactions" />
        </div>
        <p className="mt-16 text-center text-[15px] text-[#5F6368]">
          Loading receipt…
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
          <p className="mt-2 text-[14px] text-[#5F6368]">
            It may have been deleted from Settings → Transactions.
          </p>
          <button
            type="button"
            onClick={() => navigate({ to: "/transactions" })}
            className="press mt-6 h-11 rounded-[12px] bg-[#0B57D0] px-6 text-white"
          >
            Back to transactions
          </button>
        </div>
      </div>
    );
  }

  const contact = findContact(contacts, transaction.contactId);
  const receiptImage =
    customImage || contact?.receiptImage || receipt.image;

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
      <div className="fixed inset-x-0 top-0 z-[100] mx-auto w-full max-w-[430px]">
        <div
          className={`flex h-14 items-center justify-between px-3 ${
            scrolled
              ? "bg-[#EEF1F6] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              : "bg-white"
          }`}
        >
          <BackButton fallback="/transactions" />
          <div className="flex items-center">
            <button
              type="button"
              aria-label="Download receipt"
              onClick={download}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <Download size={22} />
            </button>
            <button
              type="button"
              aria-label="More options"
              onClick={() => demoToast("Receipt options")}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <MoreVertical size={22} />
            </button>
          </div>
        </div>
      </div>

      <div className="h-14" />

      <div className="mx-auto w-full max-w-[430px] px-4 pt-2">
        <div className="mb-4 rounded-xl border border-[#DADCE0] bg-white p-3">
          <p className="mb-2 text-sm font-medium text-[#202124]">
            Individual transaction image
          </p>

          <p className="mb-3 text-xs text-[#5F6368]">
            This image belongs only to this transaction.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="press flex h-10 items-center gap-2 rounded-lg bg-[#0B57D0] px-4 text-sm font-medium text-white disabled:opacity-50"
            >
              <ImagePlus size={16} />
              {uploading
                ? "Uploading..."
                : customImage
                  ? "Change image / SVG"
                  : "Upload image / SVG"}
            </button>

            {customImage && (
              <button
                type="button"
                onClick={removeTransactionImage}
                className="press flex h-10 items-center gap-2 rounded-lg border border-[#DADCE0] px-3 text-sm text-[#B3261E]"
              >
                <Trash2 size={16} />
                Remove
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
            onChange={uploadTransactionImage}
            className="hidden"
          />
        </div>
      </div>

      <div ref={captureRef} className="mx-auto max-w-[430px] bg-white px-4 pb-6 pt-2">
        {receiptImage ? (
          <div className="relative">
            <img
              src={receiptImage}
              alt="Custom demo receipt"
              className="mx-auto block h-auto w-full object-contain"
            />
            <div className="pointer-events-none absolute right-3 top-3 rounded-md bg-white/95 px-2 py-1 text-xs font-bold tracking-wider text-[#B3261E]">
              DEMO
            </div>
          </div>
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
              DEMO — No real payment was made
            </p>
          </>
        )}
      </div>

      <ReceiptActions transaction={transaction} contact={contact} />
    </div>
  );
}
