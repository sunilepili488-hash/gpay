import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CONTACTS, DEMO_BANK, SEED_MESSAGES, SEED_TRANSACTIONS } from "./data";
import { nowISO } from "./format";
import { makeDemoTxnId, makeReferenceId } from "./receipt";
import { supabase, isSupabaseConfigured } from "../supabaseClient";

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
  const cloudReady = useRef(false);
  const remoteUpdate = useRef(false);
  const lastCloudUpdatedAt = useRef(null);

  useEffect(() => {
    let cancelled = false;
    async function loadData() {
      let localState = initialState();
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.transactions)) {
            const transactions = parsed.transactions.map((transaction) => ({
              ...transaction,
              type: transaction.type || (transaction.title === "Bill payment" ? "bill" : "person"),
            }));
            localState = { ...initialState(), ...parsed, transactions };
            setState(localState);
          }
        }
      } catch {
        /* corrupt storage: fall back to the seed */
      }
      loaded.current = true;
      setHydrated(true);

      if (!isSupabaseConfigured) {
        cloudReady.current = true;
        return;
      }

      const { data, error } = await supabase
        .from("app_state")
        .select("data, updated_at")
        .eq("id", "main")
        .maybeSingle();
      if (cancelled) return;
      if (error) {
        console.error("Supabase load failed:", error.message);
        cloudReady.current = true;
        return;
      }
      if (data?.data && Array.isArray(data.data.transactions)) {
        lastCloudUpdatedAt.current = data.updated_at;
        remoteUpdate.current = true;
        setState({ ...initialState(), ...data.data });
      } else {
        const { error: insertError } = await supabase.from("app_state").upsert({
          id: "main",
          data: localState,
          updated_at: new Date().toISOString(),
        });
        if (insertError) console.error("Supabase initial save failed:", insertError.message);
      }
      cloudReady.current = true;
    }
    loadData();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked */
    }
    if (remoteUpdate.current) {
      remoteUpdate.current = false;
      return;
    }
    if (!isSupabaseConfigured || !cloudReady.current) return;
    const timeout = window.setTimeout(async () => {
      const updatedAt = new Date().toISOString();
      const { error } = await supabase.from("app_state").upsert({
        id: "main",
        data: state,
        updated_at: updatedAt,
      });
      if (error) console.error("Supabase save failed:", error.message);
      else lastCloudUpdatedAt.current = updatedAt;
    }, 450);
    return () => window.clearTimeout(timeout);
  }, [state]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    const applyRemote = async () => {
      const { data, error } = await supabase
        .from("app_state")
        .select("data, updated_at")
        .eq("id", "main")
        .maybeSingle();
      if (!active || error || !data?.data) return;
      if (data.updated_at && data.updated_at !== lastCloudUpdatedAt.current) {
        lastCloudUpdatedAt.current = data.updated_at;
        remoteUpdate.current = true;
        setState({ ...initialState(), ...data.data });
      }
    };
    const channel = supabase
      .channel("app-state-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "app_state", filter: "id=eq.main" }, applyRemote)
      .subscribe();
    const interval = window.setInterval(applyRemote, 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, []);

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
