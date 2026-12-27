import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import html2canvas from "html2canvas";
import { Download, MoreVertical } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import ReceiptActions from "@/components/receipt/ReceiptActions";
import { ReceiptSvg } from "@/components/receipt/EditableReceiptSvg";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";
import { getTransactionReceiptAsset } from "@/lib/demo/priceReceiptAssets";

export const Route = createFileRoute("/receipt/$id")({
  head: () => ({ meta: [{ title: "Pay – Receipt" }] }),
  component: ReceiptPage,
});

function formatReceiptDateTime(dateISO) {
  try {
    const d = new Date(dateISO);
    if (Number.isNaN(d.getTime())) return "23 Nov 2026, 10:43 am";
    const day = d.getDate();
    const month = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    const time = d
      .toLocaleString("en-US", { hour: "numeric", minute: "2-digit", hour12: true })
      .toLowerCase();
    return `${day} ${month} ${year}, ${time}`;
  } catch {
    return "23 Nov 2026, 10:43 am";
  }
}

function formatReceiptAmount(amount) {
  const num = Number(amount);
  if (Number.isNaN(num)) return String(amount || "0");
  return Number.isInteger(num)
    ? num.toLocaleString("en-IN")
    : num.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function ReceiptPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { transactions, contacts, hydrated } = useDemo();
  const { layout, profile, appName } = useCustomize();
  const receipt = layout.receipt;

  const [scrolled, setScrolled] = useState(false);
  const captureRef = useRef(null);
  const svgRef = useRef(null);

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

  const contact = useMemo(
    () => (transaction ? findContact(contacts, transaction.contactId) : null),
    [contacts, transaction]
  );

  const svgData = useMemo(() => {
    if (!transaction || !contact) return null;

    const custom = transaction.receiptData || {};
    const isIn = transaction.direction === "in";
    const bankLast4 = transaction.bankLast4 || transaction.accountLast4 || "2020";
    const appLabel = appName || "Google Pay";
    const contactUpi =
      contact.upiId ||
      `${(contact.name || "user").toLowerCase().replace(/[^a-z0-9]/g, "")}@okicici`;
    const myUpi = profile?.upiId || "demouser@okicici";

    return {
      direction: transaction.direction || "out",
      avatarText: custom.avatarText || (contact.name || "U").trim().charAt(0).toUpperCase(),
      avatarBg: custom.avatarBg || contact.color || "#5C6BC0",
      avatarUrl: custom.avatarUrl ?? contact.photo ?? "",
      toTitle: custom.toTitle || `${isIn ? "From" : "To"} ${contact.name || "User"}`,
      phone: custom.phone !== undefined ? custom.phone : contact.phone || "+91 ••••• •2300",
      currency: custom.currency || "₹",
      amount: custom.customAmount || custom.amount || formatReceiptAmount(transaction.amount),
      status: custom.status || transaction.status || "Completed",
      dateTime: custom.dateTime || formatReceiptDateTime(transaction.dateISO),
      bankHeader: custom.bankHeader || `ICICI Bank •••• ${bankLast4}`,
      bankLogoUrl: custom.bankLogoUrl || "",
      upiTxnLabel: custom.upiTxnLabel || "UPI transaction ID",
      upiTxnId: custom.upiTxnId || transaction.referenceId || "114287233868",
      toAccountLabel:
        custom.toAccountLabel ||
        (isIn
          ? `To: ${profile?.name || "Your Bank"} •••• ${bankLast4}`
          : `To: ${contact.fullBankingName || contact.name || "SBI Bank"}`),
      toUpiText: custom.toUpiText || `${appLabel} • ${isIn ? myUpi : contactUpi}`,
      fromAccountLabel:
        custom.fromAccountLabel ||
        (isIn
          ? `From: ${contact.fullBankingName || contact.name || "Sender"}`
          : `From: ICICI Bank •••• ${bankLast4}`),
      fromUpiText: custom.fromUpiText || `${appLabel} • ${isIn ? contactUpi : myUpi}`,
      googleTxnLabel: custom.googleTxnLabel || "Google transaction ID",
      googleTxnId: custom.googleTxnId || transaction.demoTxnId || "CICAgUihmcn3Dg",
      footerLine1:
        custom.footerLine1 || "Payments may take up to 3 working days to be reflected",
      footerLine2: custom.footerLine2 || "in your account",
      footerLogoUrl: custom.footerLogoUrl || "",
      topPadding: custom.topPadding ?? 20,
      avatarSize: custom.avatarSize ?? 60,
      nameSize: custom.nameSize ?? 16,
      nameGap: custom.nameGap ?? 24,
      statusWeight: custom.statusWeight ?? 500,
      priceSize: custom.priceSize ?? 52,
      textSize: custom.textSize ?? 14.5,
      cardExtraHeight: custom.cardExtraHeight ?? 0,
    };
  }, [transaction, contact, profile, appName]);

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

  const transactionImage = getTransactionReceiptAsset(transaction.id);
  const receiptImage =
    transaction.receiptImage || transactionImage || contact.receiptImage || receipt.image;

  const download = async () => {
    try {
      if (!receiptImage && svgRef.current) {
        const vb = svgRef.current.viewBox.baseVal;
        const w = vb?.width || 393;
        const h = vb?.height || 772;

        const serializer = new XMLSerializer();
        const svgStr = serializer.serializeToString(svgRef.current);
        const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);

        await new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const scale = 3;
            const canvas = document.createElement("canvas");
            canvas.width = w * scale;
            canvas.height = h * scale;
            const ctx = canvas.getContext("2d");
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0);
            URL.revokeObjectURL(url);

            const link = document.createElement("a");
            link.download = `pay-receipt-${transaction.id}.png`;
            link.href = canvas.toDataURL("image/png");
            link.click();
            resolve();
          };
          img.onerror = reject;
          img.src = url;
        });
        return;
      }

      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#ffffff",
        scale: 2,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `pay-receipt-${transaction.id}.png`;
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
      {/* Fixed full-width header */}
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
              aria-label="Download receipt"
              onClick={download}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <Download size={22} className="text-[#1F1F1F]" />
            </button>

            <button
              type="button"
              aria-label="More options"
              onClick={() => demoToast()}
              className="press grid h-11 w-11 place-items-center rounded-full"
            >
              <MoreVertical size={22} className="text-[#1F1F1F]" />
            </button>
          </div>
        </div>
      </div>

      {/* Space for fixed header */}
      <div className="h-14" aria-hidden="true" />

      {/* Receipt content */}
      <div ref={captureRef} className="flex justify-center bg-white px-2 pb-6 pt-0">
        {receiptImage ? (
          <img
            src={receiptImage}
            alt="Custom receipt page"
            className="mx-auto block h-auto w-full object-contain"
          />
        ) : (
          <ReceiptSvg data={svgData} svgRef={svgRef} />
        )}
      </div>

      <ReceiptActions transaction={transaction} contact={contact} />
    </div>
  );
}
