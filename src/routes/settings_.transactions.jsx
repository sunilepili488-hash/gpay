import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, ImageUp } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import DemoTransactionForm from "@/components/settings/DemoTransactionForm";
import DemoTransactionList from "@/components/settings/DemoTransactionList";
import BulkAddTransactions from "@/components/settings/BulkAddTransactions";
import ConfirmSheet from "@/components/settings/ConfirmSheet";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";
import { dateTimeLabel, inr } from "@/lib/demo/format";

export const Route = createFileRoute("/settings_/transactions")({
  head: () => ({ meta: [{ title: "Pay – transactions" }] }),
  component: DemoTransactionsPage,
});

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function DemoTransactionsPage() {
  const {
    transactions,
    contacts,
    updateTransaction,
    deleteTransaction,
    deleteTransactions,
    deleteCustomTransactions,
  } = useDemo();
  const { layout, setLayout } = useCustomize();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [imagesOpen, setImagesOpen] = useState(true);
  const [uploadingId, setUploadingId] = useState(null);
  const imageInputs = useRef({});

  const sorted = useMemo(
    () => [...transactions].sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO))),
    [transactions]
  );

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const uploadReceiptImage = (transaction, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
    const isRaster = ["image/png", "image/jpeg", "image/webp"].includes(file.type);
    if (!isSvg && !isRaster) {
      demoToast("Choose PNG, JPG, WEBP or SVG");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE) {
      demoToast("Image must be smaller than 2 MB");
      return;
    }

    setUploadingId(transaction.id);
    const reader = new FileReader();

    reader.onload = () => {
      try {
        let data = reader.result;
        if (typeof data !== "string") throw new Error("Invalid image file");

        if (isSvg) {
          const doc = new DOMParser().parseFromString(data, "image/svg+xml");
          if (doc.querySelector("parsererror") || doc.documentElement.tagName.toLowerCase() !== "svg") {
            throw new Error("Invalid SVG file");
          }
          doc.querySelectorAll("script, foreignObject, iframe, object, embed").forEach((node) => node.remove());
          doc.querySelectorAll("*").forEach((node) => {
            [...node.attributes].forEach((attr) => {
              const name = attr.name.toLowerCase();
              const value = attr.value.trim();
              if (name.startsWith("on") || ((name === "href" || name.endsWith(":href")) && !value.startsWith("#") && !value.startsWith("data:image/"))) {
                node.removeAttribute(attr.name);
              }
            });
          });
          const cleanSvg = new XMLSerializer().serializeToString(doc.documentElement);
          data = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cleanSvg)}`;
        }

        updateTransaction(transaction.id, { receiptImage: data });
        demoToast("Demo image saved for this transaction");
      } catch (error) {
        demoToast(error.message || "Could not save image");
      } finally {
        setUploadingId(null);
      }
    };

    reader.onerror = () => {
      setUploadingId(null);
      demoToast("Could not read image");
    };

    if (isSvg) reader.readAsText(file);
    else reader.readAsDataURL(file);
  };

  const removeReceiptImage = (transaction) => {
    updateTransaction(transaction.id, { receiptImage: null });
    demoToast("Assigned demo image removed");
  };

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Transactions</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Manage simulated transactions, edit their dates and times, and assign a separate demo image to each entry.
      </p>

      <div className="px-4">
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setFormOpen((open) => !open);
          }}
          className="press mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-[14px] bg-[#0B57D0] text-[15px] font-medium text-white"
        >
          <Plus size={18} /> Add transaction
        </button>

        {formOpen ? (
          <DemoTransactionForm
            key={editing?.id || "new"}
            transaction={editing}
            onDone={() => {
              setFormOpen(false);
              setEditing(null);
            }}
          />
        ) : null}

        <BulkAddTransactions />

        <div className="mt-5 flex items-center justify-between rounded-[14px] bg-[#F4F7FC] px-4 py-3">
          <span className="min-w-0 flex-1 pr-3 text-[14px] leading-snug text-[#1F1F1F]">
            Apply new entries to the balance
          </span>
          <Switch
            checked={Boolean(layout.applyToBalance)}
            onCheckedChange={(checked) => setLayout({ applyToBalance: checked })}
            aria-label="Apply new entries to the balance"
          />
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h2 className="text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">All transactions</h2>
          {selected.size > 0 ? (
            <button
              type="button"
              onClick={() => {
                deleteTransactions([...selected]);
                setSelected(new Set());
                demoToast("Selected demo transactions deleted");
              }}
              className="press text-[13px] font-medium text-[#C5221F]"
            >
              Delete selected ({selected.size})
            </button>
          ) : null}
        </div>

        <DemoTransactionList
          transactions={sorted}
          contacts={contacts}
          selected={selected}
          onToggleSelect={toggleSelect}
          onEdit={(transaction) => {
            setEditing(transaction);
            setFormOpen(true);
          }}
          onDelete={(transaction) => {
            deleteTransaction(transaction.id);
            setSelected((prev) => {
              const next = new Set(prev);
              next.delete(transaction.id);
              return next;
            });
            demoToast("Demo transaction deleted");
          }}
        />

        {/* Per-transaction demo image settings stay in Settings, not on the receipt. */}
        <section className="mt-7 overflow-hidden rounded-[16px] border border-[#DADCE0]">
          <button
            type="button"
            onClick={() => setImagesOpen((value) => !value)}
            aria-expanded={imagesOpen}
            className="flex min-h-[58px] w-full items-center justify-between bg-[#F8F9FA] px-4 text-left"
          >
            <span>
              <span className="block text-[15px] font-semibold text-[#202124]">Individual transaction images</span>
              <span className="mt-0.5 block text-[12px] text-[#5F6368]">Assign a different demo image or SVG to each entry</span>
            </span>
            <span className="text-xl text-[#5F6368]">{imagesOpen ? "−" : "+"}</span>
          </button>

          {imagesOpen ? (
            <div className="divide-y divide-[#F1F3F4]">
              {sorted.map((transaction) => {
                const contact = contacts.find((item) => item.id === transaction.contactId);
                const hasImage = Boolean(transaction.receiptImage);
                return (
                  <div key={transaction.id} className="p-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-[#202124]">{contact?.name || "Unknown contact"}</p>
                        <p className="mt-1 text-[13px] text-[#5F6368]">
                          {transaction.direction === "in" ? "+ " : ""}{inr(transaction.amount)} · {dateTimeLabel(transaction.dateISO)}
                        </p>
                        <p className="mt-1 break-all text-[11px] text-[#80868B]">ID: {transaction.id}</p>
                      </div>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${hasImage ? "bg-[#E6F4EA] text-[#137333]" : "bg-[#F1F3F4] text-[#5F6368]"}`}>
                        {hasImage ? "Image assigned" : "No image"}
                      </span>
                    </div>

                    <input
                      ref={(node) => { imageInputs.current[transaction.id] = node; }}
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                      className="hidden"
                      onChange={(event) => uploadReceiptImage(transaction, event)}
                    />

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={uploadingId === transaction.id}
                        onClick={() => imageInputs.current[transaction.id]?.click()}
                        className="press flex h-10 flex-1 items-center justify-center gap-2 rounded-[10px] bg-[#E8F0FE] px-3 text-[13px] font-semibold text-[#0B57D0] disabled:opacity-50"
                      >
                        <ImageUp size={16} />
                        {uploadingId === transaction.id ? "Uploading..." : hasImage ? "Replace image / SVG" : "Add image / SVG"}
                      </button>
                      {hasImage ? (
                        <button
                          type="button"
                          onClick={() => removeReceiptImage(transaction)}
                          className="press flex h-10 items-center justify-center gap-1 rounded-[10px] border border-[#DADCE0] px-3 text-[12px] font-medium text-[#B3261E]"
                        >
                          <Trash2 size={15} /> Remove image
                        </button>
                      ) : null}
                    </div>
                    {hasImage ? (
                      <div className="mt-3 flex items-center gap-3 rounded-lg bg-[#F8F9FA] p-2">
                        <img src={transaction.receiptImage} alt="Assigned demo image preview" className="h-16 w-16 rounded-md border border-[#DADCE0] bg-white object-contain" />
                        <p className="text-[11px] leading-relaxed text-[#5F6368]">Saved only for this transaction. The receipt keeps its DEMO identification.</p>
                      </div>
                    ) : null}
                  </div>
                );
              })}
              {!sorted.length ? <p className="p-4 text-[13px] text-[#5F6368]">Add a demo transaction first.</p> : null}
            </div>
          ) : null}
        </section>

        <button
          type="button"
          onClick={() => setConfirmClear(true)}
          className="press mt-4 flex items-center gap-2 rounded-[12px] border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F]"
        >
          <Trash2 size={16} className="text-[#C5221F]" /> Delete all generated
        </button>
      </div>

      <ConfirmSheet
        open={confirmClear}
        title="Delete all generated transactions?"
        body="Only transactions you added yourself are removed. The original sample entries stay."
        confirmLabel="Delete"
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          deleteCustomTransactions();
          setConfirmClear(false);
          setSelected(new Set());
          demoToast("Custom demo transactions deleted");
        }}
      />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">Demo transactions — no real money</p>
    </div>
  );
}
