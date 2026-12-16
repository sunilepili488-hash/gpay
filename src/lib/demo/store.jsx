import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CONTACTS, DEMO_BANK, SEED_MESSAGES, SEED_TRANSACTIONS } from "./data";
import { nowISO } from "./format";
import { makeDemoTxnId, makeReferenceId } from "./receipt";

const STORAGE_KEY = "pay.v1";

function initialState() {
  return {
    balance: DEMO_BANK.balance,
    transactions: SEED_TRANSACTIONS,
    messages: SEED_MESSAGES,
    contacts: CONTACTS,
  };
}

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  // The seed is the first render on both server and client, so hydration matches.
  // Saved data is merged in after mount.
  const [state, setState] = useState(initialState);
  // `hydrated` lets a screen wait for localStorage instead of rendering a
  // stale seed (which used to make new receipts look "not found").
  const [hydrated, setHydrated] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.transactions)) {
          // Older saves have no transaction "type": derive it once.
          const transactions = parsed.transactions.map((transaction) => ({
            ...transaction,
            type: transaction.type || (transaction.title === "Bill payment" ? "bill" : "person"),
          }));
          setState({ ...initialState(), ...parsed, transactions });
        }
      }
    } catch {
      /* corrupt storage: fall back to the seed */
    }
    loaded.current = true;
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked */
    }
  }, [state]);

  const addPayment = useCallback(
    ({ contactId, amount, note = "", accountLast4 = "" }) => {
      const value = Math.round(Number(amount) * 100) / 100;
      if (!value || value <= 0) return { ok: false, reason: "Enter a valid amount" };
      if (value > state.balance) return { ok: false, reason: "Insufficient balance" };
      const transaction = {
        id: "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
        contactId,
        amount: value,
        direction: "out",
        type: "person",
        title: "Paid",
        dateISO: nowISO(),
        status: "Completed",
        note,
        accountLast4,
        bankLast4: accountLast4 || "3212",
        demoTxnId: makeDemoTxnId(),
        referenceId: makeReferenceId(),
      };
      setState((prev) => ({
        ...prev,
        balance: Math.round((prev.balance - value) * 100) / 100,
        transactions: [transaction, ...prev.transactions],
      }));
      return { ok: true, transaction };
    },
    [state.balance]
  );

  const addMessage = useCallback((contactId, text) => {
    const trimmed = String(text || "").trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: "m" + Date.now().toString(36),
          contactId,
          text: trimmed,
          dateISO: nowISO(),
          direction: "out",
        },
      ],
    }));
  }, []);

  const addContact = useCallback((contact) => {
    setState((prev) => {
      if (prev.contacts.some((c) => c.id === contact.id)) return prev;
      return { ...prev, contacts: [...prev.contacts, contact] };
    });
  }, []);

  // Keeps the contact id stable, so every transaction stays linked.
  const updateContact = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.map((contact) =>
        contact.id === id ? { ...contact, ...patch } : contact
      ),
    }));
  }, []);

  const deleteContact = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      contacts: prev.contacts.filter((contact) => contact.id !== id),
    }));
  }, []);

  // Custom demo transactions added from Settings. `applyToBalance` is opt-in so
  // backdated entries never move the demo balance by surprise.
  const addTransaction = useCallback((transaction, { applyToBalance = false } = {}) => {
    const value = Math.round(Number(transaction.amount) * 100) / 100;
    if (!value || value <= 0) return { ok: false, reason: "Enter a valid amount" };
    const record = {
      ...transaction,
      id: transaction.id || `t${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`,
      amount: value,
      status: "Completed",
      custom: true,
      bankLast4: transaction.bankLast4 || "3212",
      demoTxnId: transaction.demoTxnId || makeDemoTxnId(),
      referenceId: transaction.referenceId || makeReferenceId(),
    };
    setState((prev) => ({
      ...prev,
      balance:
        applyToBalance && transaction.direction === "out"
          ? Math.round((prev.balance - value) * 100) / 100
          : prev.balance,
      transactions: [...prev.transactions, record],
    }));
    return { ok: true, transaction: record };
  }, []);

  // Bulk add (quick generator / pasted list / CSV). One state update, one
  // optional balance adjustment, full receipt data on every record.
  const addTransactions = useCallback((list, { applyToBalance = false } = {}) => {
    const stamp = Date.now().toString(36);
    const records = list
      .map((item, index) => {
        const value = Math.round(Number(item.amount) * 100) / 100;
        if (!value || value <= 0) return null;
        return {
          ...item,
          id: item.id || `t${stamp}${index}${Math.random().toString(36).slice(2, 4)}`,
          amount: value,
          direction: item.direction === "in" ? "in" : "out",
          type: item.type || "person",
          title: item.title || (item.direction === "in" ? "Received" : "Paid"),
          status: "Completed",
          custom: true,
          bankLast4: item.bankLast4 || "3212",
          demoTxnId: item.demoTxnId || makeDemoTxnId(),
          referenceId: item.referenceId || makeReferenceId(),
        };
      })
      .filter(Boolean);

    if (!records.length) return [];

    setState((prev) => {
      const delta = records.reduce(
        (sum, record) => sum + (record.direction === "in" ? record.amount : -record.amount),
        0
      );
      return {
        ...prev,
        balance: applyToBalance ? Math.round((prev.balance + delta) * 100) / 100 : prev.balance,
        transactions: [...prev.transactions, ...records],
      };
    });
    return records;
  }, []);

  const deleteTransactions = useCallback((ids) => {
    const wanted = new Set(ids);
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => !wanted.has(transaction.id)),
    }));
  }, []);

  const updateTransaction = useCallback((id, patch) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, ...patch } : transaction
      ),
    }));
  }, []);

  const deleteTransaction = useCallback((id) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => transaction.id !== id),
    }));
  }, []);

  const deleteCustomTransactions = useCallback(() => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => !transaction.custom),
    }));
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(initialState());
  }, []);

  const value = useMemo(
    () => ({
      ...state,
      hydrated,
      addPayment,
      addMessage,
      addContact,
      updateContact,
      deleteContact,
      addTransaction,
      addTransactions,
      updateTransaction,
      deleteTransaction,
      deleteTransactions,
      deleteCustomTransactions,
      reset,
    }),
    [
      state,
      hydrated,
      addPayment,
      addMessage,
      addContact,
      updateContact,
      deleteContact,
      addTransaction,
      addTransactions,
      updateTransaction,
      deleteTransaction,
      deleteTransactions,
      deleteCustomTransactions,
      reset,
    ]
  );

  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}

export function findContact(contacts, id) {
  const found = contacts.find((c) => c.id === id);
  if (!found) {
    return {
      id,
      name: "contact",
      fullBankingName: "Contact",
      phone: "+91 00000 00000",
      color: "#5F6368",
    };
  }
  return { ...found, fullBankingName: found.fullBankingName || found.name };
}
