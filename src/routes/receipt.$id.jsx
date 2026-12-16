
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
import { getPriceReceiptAsset } from "@/lib/demo/priceReceiptAssets";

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
  const captureRef = useRef(null);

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

          <p className="mt-2 text-[14px] leading-snug text-[#5F6368]">
            It may have been deleted from Settings → Transactions.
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
