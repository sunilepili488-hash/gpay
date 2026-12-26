import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import DemoTransactionForm from "@/components/settings/DemoTransactionForm";
import DemoTransactionList from "@/components/settings/DemoTransactionList";
import BulkAddTransactions from "@/components/settings/BulkAddTransactions";
import ConfirmSheet from "@/components/settings/ConfirmSheet";
import { Switch } from "@/components/ui/switch";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/settings_/transactions")({
  head: () => ({ meta: [{ title: "Pay – transactions" }] }),
  component: DemoTransactionsPage,
});

function DemoTransactionsPage() {
  const { transactions, contacts, deleteTransaction, deleteTransactions, deleteCustomTransactions } = useDemo();
  const { layout, setLayout } = useCustomize();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [selected, setSelected] = useState(() => new Set());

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

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]"> transactions</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Added transactions appear in History with a full receipt. All entries are simulated.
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
          <Plus size={18} /> Add  transaction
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
            demoToast("transaction deleted");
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
          demoToast("Custom transactions deleted");
        }}
      />

      <p className="mt-8 px-4 text-center text-[12px] font-medium text-[#5F6368]"> – no real money</p>
    </div>
  );
}
