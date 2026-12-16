import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2, ImageUp } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import DemoTransactionForm from "@/components/settings/DemoTransactionForm";
import DemoTransactionList from "@/components/settings/DemoTransactionList";
import BulkAddTransactions from "@/components/settings/BulkAddTransactions";
import ConfirmSheet from "@/components/settings/ConfirmSheet";
import { Switch } from "@/components/ui/switch";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/settings_/transactions")({
  head: () => ({ meta: [{ title: "Pay – transactions" }] }),
  component: DemoTransactionsPage,
});

function formatTransactionDate(value) {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function DemoTransactionsPage() {
  const {
    transactions,
    contacts,
    deleteTransaction,
    deleteTransactions,
    deleteCustomTransactions,
    updateTransaction,
  } = useDemo();
  const { layout, setLayout } = useCustomize();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selected, setSelected] = useState(() => new Set());
  const [imageBusyId, setImageBusyId] = useState(null);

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

  const handleReceiptImage = (transactionId, event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
    const isRaster = ["image/png", "image/jpeg", "image/webp"].includes(file.type);

    if (!isSvg && !isRaster) {
      demoToast("Choose a PNG, JPG, WEBP or SVG image");
      return;
    }

    // Keep the file limit modest because the demo store persists data in localStorage.
    if (file.size > 1.5 * 1024 * 1024) {
      demoToast("Choose an image smaller than 1.5 MB");
      return;
    }

    setImageBusyId(transactionId);
    const reader = new FileReader();

    reader.onload = () => {
      try {
        if (typeof reader.result !== "string") throw new Error("Invalid image");
        updateTransaction(transactionId, { receiptImage: reader.result });
        demoToast("Demo image assigned to this transaction");
      } catch {
        demoToast("Could not save image. Try a smaller file.");
      } finally {
        setImageBusyId(null);
      }
    };

    reader.onerror = () => {
      setImageBusyId(null);
      demoToast("Could not read the selected image");
    };

    reader.readAsDataURL(file);
  };

  const removeReceiptImage = (transactionId) => {
    updateTransaction(transactionId, { receiptImage: null });
    demoToast("Assigned demo image removed");
  };

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Transactions</h1>
      </div>

      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Add simulated transactions and manage a separate clearly identified demo image for each entry.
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

        <section className="mt-7" aria-labelledby="individual-demo-images-heading">
          <div className="mb-2">
            <h2 id="individual-demo-images-heading" className="text-[13px] font-semibold uppercase tracking-wide text-[#5F6368]">
              Individual transaction images
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-[#5F6368]">
              Assign a different demo image to each transaction. Two entries with the same amount remain separate.
            </p>
          </div>

          <div className="space-y-3">
            {sorted.map((transaction) => {
              const contact = findContact(contacts, transaction.contactId);
              const assignedImage = transaction.receiptImage;
              const isBusy = imageBusyId === transaction.id;

              return (
                <article key={transaction.id} className="rounded-xl border border-[#DADCE0] bg-white p-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-semibold text-[#202124]">
                        {contact?.name || transaction.name || "Demo contact"}
                      </p>
                      <p className="mt-1 text-[14px] text-[#202124]">
                        ₹{Number(transaction.amount || 0).toLocaleString("en-IN")} · {transaction.direction === "in" ? "Received" : "Paid"}
                      </p>
                      <p className="mt-1 break-all text-[11px] text-[#6B7280]">
                        {formatTransactionDate(transaction.dateISO)} · ID: {transaction.id}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-md border border-[#B3261E] bg-[#FCE8E6] px-2 py-1 text-[10px] font-bold tracking-wider text-[#B3261E]">
                      DEMO
                    </span>
                  </div>

                  {assignedImage ? (
                    <div className="relative mt-3 overflow-hidden rounded-lg border border-[#E5E7EB] bg-[#F8FAFC]">
                      <img src={assignedImage} alt="Assigned demo image preview" className="max-h-44 w-full object-contain" />
                      <span className="absolute right-2 top-2 rounded bg-white/95 px-2 py-1 text-[10px] font-bold tracking-wider text-[#B3261E]">
                        DEMO
                      </span>
                    </div>
                  ) : (
                    <div className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-4 text-center text-[12px] text-[#6B7280]">
                      No individual image assigned. The default demo receipt design will be used.
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <label className={`press inline-flex h-10 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#E8F0FE] px-3 text-[13px] font-semibold text-[#0B57D0] ${isBusy ? "pointer-events-none opacity-50" : ""}`}>
                      <ImageUp size={16} />
                      {isBusy ? "Uploading..." : assignedImage ? "Replace image / SVG" : "Add image / SVG"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                        onChange={(event) => handleReceiptImage(transaction.id, event)}
                        disabled={isBusy}
                        className="hidden"
                      />
                    </label>

                    {assignedImage ? (
                      <button
                        type="button"
                        onClick={() => removeReceiptImage(transaction.id)}
                        className="press inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#DADCE0] px-3 text-[13px] font-medium text-[#B3261E]"
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    ) : null}
                  </div>
                  <p className="mt-2 text-[11px] leading-relaxed text-[#6B7280]">
                    Saved only for this transaction. PNG, JPG, WEBP or SVG · maximum 1.5 MB. The receipt must retain its DEMO identification.
                  </p>
                </article>
              );
            })}

            {!sorted.length ? (
              <p className="rounded-xl border border-dashed border-[#DADCE0] px-4 py-6 text-center text-[13px] text-[#6B7280]">
                No transactions available. Add a transaction first.
              </p>
            ) : null}
          </div>
        </section>

        <div className="mt-7 flex items-center justify-between">
          <h2 className="text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
            All transactions
          </h2>
          {selected.size ? (
            <button
              type="button"
              onClick={() => {
                deleteTransactions([...selected]);
                setSelected(new Set());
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
            demoToast("Transaction deleted");
          }}
        />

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
        body="Only the transactions you added yourself are removed. The seed payments stay."
        confirmLabel="Delete"
        onClose={() => setConfirmClear(false)}
        onConfirm={() => {
          deleteCustomTransactions();
          setConfirmClear(false);
          setSelected(new Set());
          demoToast("Custom transactions deleted");
        }}
      />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]">
        Demo environment — no real money
      </p>
    </div>
  );
}
