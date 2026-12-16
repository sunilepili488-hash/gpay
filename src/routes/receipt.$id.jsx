
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import html2canvas from "html2canvas";
import {
  Download,
  MoreVertical,
  ImagePlus,
  Trash2,
} from "lucide-react";

import BackButton from "@/components/demo/BackButton";
import ReceiptActions from "@/components/receipt/ReceiptActions";
import ReceiptHeader from "@/components/receipt/ReceiptHeader";
import ReceiptDetails from "@/components/receipt/ReceiptDetails";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

const STORAGE_KEY = "demo-transaction-receipt-images-v1";
const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

export const Route = createFileRoute("/receipt/$id")({
  head: () => ({ meta: [{ title: "Pay – Demo Receipt" }] }),
  component: ReceiptPage,
});

function readSavedImages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function sanitizeSvg(svgText) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, "image/svg+xml");

  if (doc.querySelector("parsererror")) {
    throw new Error("Invalid SVG file.");
  }

  const root = doc.documentElement;

  if (root.tagName.toLowerCase() !== "svg") {
    throw new Error("Invalid SVG file.");
  }

  doc.querySelectorAll(
    "script, foreignObject, iframe, object, embed"
  ).forEach((node) => node.remove());

  doc.querySelectorAll("*").forEach((node) => {
    [...node.attributes].forEach((attribute) => {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim().toLowerCase();

      if (
        name.startsWith("on") ||
        ((name === "href" || name.endsWith(":href")) &&
          !value.startsWith("#") &&
          !value.startsWith("data:image/"))
      ) {
        node.removeAttribute(attribute.name);
      }
    });
  });

  return new XMLSerializer().serializeToString(root);
}

function ReceiptPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();

  const { transactions, contacts, hydrated } = useDemo();
  const { layout } = useCustomize();
  const receipt = layout.receipt;

  const [expanded, setExpanded] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const [transactionImages, setTransactionImages] = useState(readSavedImages);

  const captureRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(transactionImages)
      );
    } catch {
      demoToast("Storage full. Try a smaller image.");
    }
  }, [transactionImages]);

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

  const assignedImage = transactionImages[id] || null;

  const contact = transaction
    ? findContact(contacts, transaction.contactId)
    : null;

  const receiptImage = assignedImage || receipt.image;

  const uploadTransactionImage = async (event) => {
    const file = event.target.files?.[0];

    event.target.value = "";

    if (!file) return;

    const isSvg =
      file.type === "image/svg+xml" ||
      file.name.toLowerCase().endsWith(".svg");

    const allowedTypes = [
      "image/png",
      "image/jpeg",
      "image/webp",
    ];

    if (!isSvg && !allowedTypes.includes(file.type)) {
      demoToast("Choose PNG, JPG, WEBP or SVG.");
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      demoToast("Image must be smaller than 2 MB.");
      return;
    }

    try {
      let dataUrl;

      if (isSvg) {
        const svgText = await file.text();
        const safeSvg = sanitizeSvg(svgText);

        dataUrl =
          "data:image/svg+xml;charset=utf-8," +
          encodeURIComponent(safeSvg);
      } else {
        dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Image read failed"));

          reader.readAsDataURL(file);
        });
      }

      setTransactionImages((previous) => ({
        ...previous,
        [id]: dataUrl,
      }));

      demoToast("Demo receipt image saved.");
    } catch (error) {
      demoToast(error.message || "Could not upload image.");
    }
  };

  const removeTransactionImage = () => {
    setTransactionImages((previous) => {
      const updated = { ...previous };
      delete updated[id];
      return updated;
    });

    demoToast("Custom image removed.");
  };

  const download = async () => {
    try {
      if (!captureRef.current) return;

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
      demoToast("Could not export this demo receipt.");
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
            This demo receipt is no longer available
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

  return (
    <div
      className="min-h-[100dvh] bg-white"
      style={{ paddingBottom: receipt.actionHeight + 90 }}
    >
      {/* Fixed header */}
      <div className="fixed inset-x-0 top-0 z-[100] mx-auto w-full max-w-[430px]">
        <div
          className={`flex h-14 w-full items-center justify-between px-3 transition-[background-color,box-shadow] duration-200 ${
            scrolled
              ? "bg-[#EEF1F6] shadow-[0_1px_4px_rgba(0,0,0,0.08)]"
              : "bg-white"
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

      {/* Per-transaction image settings */}
      <div className="mx-4 mb-4 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] p-3">
        <p className="text-sm font-semibold text-[#202124]">
          This transaction's demo receipt image
        </p>

        <p className="mt-1 text-xs text-[#5F6368]">
          Transaction ID: {transaction.id}
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="press flex h-10 items-center gap-2 rounded-lg bg-[#0B57D0] px-4 text-sm font-medium text-white"
          >
            <ImagePlus size={17} />
            {assignedImage ? "Change image / SVG" : "Upload image / SVG"}
          </button>

          {assignedImage && (
            <button
              type="button"
              onClick={removeTransactionImage}
              className="press flex h-10 items-center gap-2 rounded-lg border border-[#DADCE0] bg-white px-3 text-sm text-[#B3261E]"
            >
              <Trash2 size={16} />
              Remove
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
            onChange={uploadTransactionImage}
            className="hidden"
          />
        </div>

        <p className="mt-2 text-xs text-[#5F6368]">
          PNG, JPG, WEBP or SVG · Maximum 2 MB · Saved separately for this demo transaction.
        </p>
      </div>

      {/* Receipt content and download capture */}
      <div
        ref={captureRef}
        className="relative bg-white px-4 pb-6 pt-2"
      >
        {receiptImage ? (
          <img
            src={receiptImage}
            alt="Custom demo receipt design"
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
          </>
        )}

        {/* Always visible demo identification */}
        <div className="mt-4 flex justify-center">
          <span className="rounded-md border-2 border-[#B3261E] px-4 py-1 text-sm font-bold tracking-[2px] text-[#B3261E]">
            DEMO
          </span>
        </div>

        <p className="mt-2 text-center text-xs text-[#5F6368]">
          Sample transaction · No real payment was made
        </p>
      </div>

      <ReceiptActions transaction={transaction} contact={contact} />
    </div>
  );
}
