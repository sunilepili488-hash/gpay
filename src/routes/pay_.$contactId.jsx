import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AlertCircle, MoreVertical, ShieldCheck, X } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import NumericKeypad from "@/components/demo/NumericKeypad";
import AccountSheet from "@/components/pay/AccountSheet";
import PayPin from "@/components/pay/PayPin";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { typedAmountLabel } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/pay_/$contactId")({
  validateSearch: (search) => ({
    amount: search?.amount === undefined ? undefined : Number(search.amount),
  }),
  head: () => ({ meta: [{ title: "Pay – Pay" }] }),
  component: PayAmountPage,
});

function PayAmountPage() {
  const { contactId } = Route.useParams();
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { contacts, balance, addPayment } = useDemo();
  const { askPin } = useCustomize();

  const [amount, setAmount] = useState(search.amount ? String(search.amount) : "");
  const [note, setNote] = useState("");
  const [noteOpen, setNoteOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [paying, setPaying] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);

  const contact = findContact(contacts, contactId);
  const value = Number(amount || 0);
  const insufficient = value > balance;
  const label = typedAmountLabel(amount);

  const pressKey = (key) => {
    setAmount((prev) => {
      if (key === ".") {
        if (prev.includes(".")) return prev;
        return prev ? `${prev}.` : "0.";
      }
      const [whole, decimals] = prev.split(".");
      if (decimals !== undefined && decimals.length >= 2) return prev;
      if (decimals === undefined && whole.length >= 7) return prev;
      return prev + key;
    });
  };

  const finish = (account) => {
    const result = addPayment({
      contactId: contact.id,
      amount: value,
      note,
      accountLast4: account?.last4 || "2020",
    });
    if (!result.ok) {
      setPaying(false);
      setSheetOpen(false);
      setPinOpen(false);
      demoToast(result.reason);
      return;
    }
    navigate({ to: "/pay/success/$txId", params: { txId: result.transaction.id }, replace: true });
  };

  return (
    <div className="anim-slide flex h-[100dvh] flex-col bg-white">
      <div className="flex items-center justify-between px-2 pt-2">
        <button
          type="button"
          aria-label="Close"
          onClick={() => navigate({ to: "/person/$id", params: { id: contact.id } })}
          className="press grid h-11 w-11 place-items-center rounded-full"
        >
          <X size={24} className="text-[#1F1F1F]" />
        </button>
        <div className="flex items-center">
          <button
            type="button"
            aria-label="Report"
            onClick={() => demoToast()}
            className="press grid h-11 w-11 place-items-center rounded-full"
          >
            <AlertCircle size={22} className="text-[#1F1F1F]" />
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

      <div className="flex flex-col items-center px-6 pt-8">
        <Avatar contact={contact} size={78} className="border border-[#DADCE0]" />
        <p className="mt-3 max-w-full truncate text-[28px] leading-tight text-[#1F1F1F]">
          Paying {contact.name}
        </p>

        <p className="mt-1 flex max-w-full items-center gap-1.5 text-[15px] text-[#1F1F1F]">
          <ShieldCheck size={17} className="shrink-0 text-[#137333]" />
          <span className="truncate">
            <span className="text-[#5F6368]">Banking name: </span>
            {contact.fullBankingName}
          </span>
        </p>
        <p className="mt-1 text-[13px] text-[#5F6368]">{contact.phone}</p>

        <p
          className={`mt-5 text-[64px] font-normal leading-none tracking-tight ${
            amount ? "text-[#1F1F1F]" : "text-[#9AA0A6]"
          }`}
        >
          ₹ {label}
        </p>
        {insufficient ? (
          <p className="mt-2 text-[13px] font-medium text-[#C5221F]">Insufficient  balance</p>
        ) : null}

        {noteOpen ? (
          <input
            autoFocus
            value={note}
            maxLength={40}
            onChange={(event) => setNote(event.target.value)}
            onBlur={() => setNoteOpen(false)}
            placeholder="Add a note"
            aria-label="Add a note"
            className="mt-3 w-full max-w-[280px] rounded-[14px] bg-[#F4F7FC] px-3 py-2 text-center text-[14px] outline-none"
          />
        ) : (
          <button
            type="button"
            onClick={() => setNoteOpen(true)}
            className="press mt-3 max-w-[280px] truncate rounded-[14px] bg-[#F4F7FC] px-4 py-2 text-[14px] text-[#1F1F1F]"
          >
            {note || "Add note"}
          </button>
        )}

        <p className="mt-3 rounded-full bg-[#FEF7E0] px-3 py-1 text-[11px] font-medium text-[#B06000]">
          No real money moves
        </p>
      </div>

      <div className="flex-1" />

      <div className="flex justify-end px-4 pb-2">
        <button
          type="button"
          aria-label="Continue"
          disabled={!value || insufficient}
          onClick={() => setSheetOpen(true)}
          className={`press grid h-16 w-16 place-items-center rounded-[20px] text-[26px] text-white ${
            !value || insufficient ? "bg-[#C4C7C5]" : "bg-[#0B57D0]"
          }`}
        >
          →
        </button>
      </div>

      <div className="pb-[calc(12px+env(safe-area-inset-bottom))]">
        <NumericKeypad dot onKey={pressKey} onBackspace={() => setAmount((prev) => prev.slice(0, -1))} />
      </div>

      {sheetOpen ? (
        <AccountSheet
          amount={label}
          paying={paying}
          onClose={() => {
            if (paying) return;
            setSheetOpen(false);
          }}
          onPay={(account) => {
            setPaying(true);
            setTimeout(() => {
              if (askPin) {
                setPaying(false);
                setSheetOpen(false);
                setPinOpen(true);
                return;
              }
              finish(account);
            }, 1000);
          }}
        />
      ) : null}

      {pinOpen ? (
        <PayPin
          amount={label}
          paying={paying}
          onConfirm={() => {
            setPaying(true);
            setTimeout(() => finish(null), 700);
          }}
        />
      ) : null}
    </div>
  );
}
