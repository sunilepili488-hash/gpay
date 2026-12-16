
import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import html2canvas from "html2canvas";
import { Download, MoreVertical } from "lucide-react";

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
  } = useDemo();

  const { layout } = useCustomize();
  const receipt = layout.receipt;

  const [expanded, setExpanded] = useState(true);
  const [scrolled, setScrolled] = useState(false);

  const captureRef = useRef(null);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;

      const node =
        document.scrollingElement || document.documentElement;

      setScrolled(
        (node?.scrollTop || window.scrollY || 0) > 8
      );
    };

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(measure);
      }
    };

    window.addEventListener("scroll", schedule, {
      passive: true,
    });

    measure();

    return () => {
      window.removeEventListener("scroll", schedule);

      if (frame) {
        cancelAnimationFrame(frame);
      }
    };
  }, []);

  const transaction = transactions.find(
    (t) => t.id === id
  );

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
            onClick={() =>
              navigate({ to: "/transactions" })
            }
            className="press mt-6 h-11 rounded-[12px] bg-[#0B57D0] px-6 text-[15px] font-medium text-white"
          >
            Back to transactions
          </button>
        </div>
      </div>
    );
  }

  const contact = findContact(
    contacts,
    transaction.contactId
  );

  // Each transaction uses its own assigned image first.
  const receiptImage =
    transaction.receiptImage ||
    contact?.receiptImage ||
    receipt.image;

  const download = async () => {
    try {
      if (!captureRef.current) {
        throw new Error("Receipt not found");
      }

      const canvas = await html2canvas(
        captureRef.current,
        {
          backgroundColor: "#ffffff",
          scale: 2,
          useCORS: true,
        }
      );

      const link = document.createElement("a");

      link.download =
        `demo-receipt-${transaction.id}.png`;

      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      demoToast("Could not export this receipt");
    }
  };

  return (
    <div
      className="min-h-[100dvh] bg-white"
      style={{
        paddingBottom: receipt.actionHeight + 72,
      }}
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
              <Download
                size={22}
                className="text-[#1F1F1F]"
              />
            </button>

            <button
              type="button"
              aria-label="More options"
              onClick={() => demoToast("Demo receipt")}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <MoreVertical
                size={22}
                className="text-[#1F1F1F]"
              />
            </button>
          </div>
        </div>
      </div>

      {/* Space for fixed header */}
      <div
        className="h-14"
        aria-hidden="true"
      />

      {/* Receipt content */}
      <div
        ref={captureRef}
        className="bg-white px-4 pb-6 pt-2"
      >
        {/* Visible DEMO identification */}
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
              onToggle={() =>
                setExpanded((value) => !value)
              }
            />

            <p className="mt-6 text-center text-[13px] font-medium text-[#5F6368]">
              DEMO — No real payment was made
            </p>
          </>
        )}
      </div>

      {/* Existing receipt actions */}
      <ReceiptActions
        transaction={transaction}
        contact={contact}
      />
    </div>
  );
}
