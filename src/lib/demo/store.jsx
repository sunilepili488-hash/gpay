import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CONTACTS, DEMO_BANK, SEED_MESSAGES, SEED_TRANSACTIONS } from "./data";
import { nowISO } from "./format";
import { makeDemoTxnId, makeReferenceId } from "./receipt";
import { supabase, isSupabaseConfigured } from "../supabaseClient";

const STORAGE_KEY = "pay.v1";

const CLIENT_ID =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `store_${Date.now()}_${Math.random().toString(36).slice(2)}`;

function stripSyncMeta(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const { _sync, ...rest } = obj;
  return rest;
}

function initialState() {
  return {
    balance: DEMO_BANK.balance,
    transactions: SEED_TRANSACTIONS,
    messages: SEED_MESSAGES,
    contacts: CONTACTS,
  };
}

function normalizeState(raw) {
  const base = initialState();
  const clean = stripSyncMeta(raw);
  if (!clean || !Array.isArray(clean.transactions)) return base;
  const transactions = clean.transactions.map((transaction) => ({
    ...transaction,
    type: transaction.type || (transaction.title === "Bill payment" ? "bill" : "person"),
  }));
  return { ...base, ...clean, transactions };
}

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const [state, setState] = useState(initialState);
  const [hydrated, setHydrated] = useState(false);

  const loaded = useRef(false);
  const cloudReady = useRef(false);
  const remoteUpdate = useRef(false);
  const lastCloudSnapshot = useRef("");
  const savingRef = useRef(false);
  const needsResaveRef = useRef(false);
  const saveTimerRef = useRef(null);
  const lastLocalMutationAtRef = useRef(0);

  const latestStateRef = useRef(state);
  latestStateRef.current = state;

  const markLocalMutation = useCallback(() => {
    lastLocalMutationAtRef.current = Date.now();
  }, []);

  const flushCloudSave = useCallback(async (overrideState = null) => {
    if (!loaded.current || !cloudReady.current || !isSupabaseConfigured) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    if (overrideState) {
      latestStateRef.current = overrideState;
    }

    if (savingRef.current) {
      needsResaveRef.current = true;
      return;
    }

    const current = latestStateRef.current;
    if (!current) return;

    const snapshot = JSON.stringify(current);
    if (snapshot === lastCloudSnapshot.current) return;

    savingRef.current = true;
    needsResaveRef.current = false;
    lastCloudSnapshot.current = snapshot;

    try {
      const { error } = await supabase.from("app_state").upsert({
        id: "main",
        data: {
          ...current,
          _sync: {
            clientId: CLIENT_ID,
            ts: Date.now(),
          },
        },
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error("Supabase save failed:", error.message);
        lastCloudSnapshot.current = "";
      }
    } finally {
      savingRef.current = false;
      if (needsResaveRef.current) {
        needsResaveRef.current = false;
        flushCloudSave();
      }
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      let localState = initialState();
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && Array.isArray(parsed.transactions)) {
            localState = normalizeState(parsed);
            latestStateRef.current = localState;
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
        if (lastLocalMutationAtRef.current === 0) {
          const normalized = normalizeState(data.data);
          lastCloudSnapshot.current = JSON.stringify(normalized);
          remoteUpdate.current = true;
          latestStateRef.current = normalized;
          setState(normalized);
        }
      } else {
        const { error: insertError } = await supabase.from("app_state").upsert({
          id: "main",
          data: {
            ...localState,
            _sync: {
              clientId: CLIENT_ID,
              ts: Date.now(),
            },
          },
          updated_at: new Date().toISOString(),
        });
        if (insertError) {
          console.error("Supabase initial save failed:", insertError.message);
        } else {
          lastCloudSnapshot.current = JSON.stringify(localState);
        }
      }

      cloudReady.current = true;
    }

    loadData();
    return () => {
      cancelled = true;
    };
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

    const snapshot = JSON.stringify(state);
    if (snapshot === lastCloudSnapshot.current) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      flushCloudSave(state);
    }, 350);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [state, flushCloudSave]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;

    const applyRemote = async (payload) => {
      if (!active) return;

      // Never overwrite while saving or right after a local edit.
      if (savingRef.current || needsResaveRef.current) return;
      if (Date.now() - lastLocalMutationAtRef.current < 2500) return;

      let remoteData = payload?.new?.data;
      if (!remoteData || typeof remoteData !== "object") {
        const { data, error } = await supabase
          .from("app_state")
          .select("data, updated_at")
          .eq("id", "main")
          .maybeSingle();

        if (!active || error || !data?.data) return;
        remoteData = data.data;
      }

      // Ignore echoes triggered by this same tab/client.
      if (remoteData?._sync?.clientId === CLIENT_ID) return;

      if (savingRef.current || needsResaveRef.current) return;
      if (Date.now() - lastLocalMutationAtRef.current < 2500) return;

      if (!Array.isArray(remoteData.transactions)) return;

      const normalized = normalizeState(remoteData);
      const snapshot = JSON.stringify(normalized);
      if (snapshot !== lastCloudSnapshot.current) {
        lastCloudSnapshot.current = snapshot;
        remoteUpdate.current = true;
        latestStateRef.current = normalized;
        setState(normalized);
      }
    };

    const channel = supabase
      .channel("app-state-live")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "app_state", filter: "id=eq.main" },
        applyRemote
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const addPayment = useCallback(
    ({ contactId, amount, note = "", accountLast4 = "" }) => {
      const value = Math.round(Number(amount) * 100) / 100;
      if (!value || value <= 0) return { ok: false, reason: "Enter a valid amount" };
      if (value > latestStateRef.current.balance) return { ok: false, reason: "Insufficient balance" };
      markLocalMutation();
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
    [markLocalMutation]
  );

  const addMessage = useCallback(
    (contactId, text) => {
      const trimmed = String(text || "").trim();
      if (!trimmed) return;
      markLocalMutation();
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
    },
    [markLocalMutation]
  );

  const addContact = useCallback(
    (contact) => {
      markLocalMutation();
      setState((prev) => {
        if (prev.contacts.some((c) => c.id === contact.id)) return prev;
        return { ...prev, contacts: [...prev.contacts, contact] };
      });
    },
    [markLocalMutation]
  );

  const updateContact = useCallback(
    (id, patch) => {
      markLocalMutation();
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.map((contact) =>
          contact.id === id ? { ...contact, ...patch } : contact
        ),
      }));
    },
    [markLocalMutation]
  );

  const deleteContact = useCallback(
    (id) => {
      markLocalMutation();
      setState((prev) => ({
        ...prev,
        contacts: prev.contacts.filter((contact) => contact.id !== id),
      }));
    },
    [markLocalMutation]
  );

  const addTransaction = useCallback(
    (transaction, { applyToBalance = false } = {}) => {
      const value = Math.round(Number(transaction.amount) * 100) / 100;
      if (!value || value <= 0) return { ok: false, reason: "Enter a valid amount" };
      markLocalMutation();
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
    },
    [markLocalMutation]
  );

  const addTransactions = useCallback(
    (list, { applyToBalance = false } = {}) => {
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

      markLocalMutation();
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
    },
    [markLocalMutation]
  );

  const deleteTransactions = useCallback(
    (ids) => {
      markLocalMutation();
      const wanted = new Set(ids);
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((transaction) => !wanted.has(transaction.id)),
      }));
    },
    [markLocalMutation]
  );

  const updateTransaction = useCallback(
    (id, patch) => {
      markLocalMutation();
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((transaction) =>
          transaction.id === id ? { ...transaction, ...patch } : transaction
        ),
      }));
    },
    [markLocalMutation]
  );

  const deleteTransaction = useCallback(
    (id) => {
      markLocalMutation();
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((transaction) => transaction.id !== id),
      }));
    },
    [markLocalMutation]
  );

  const deleteCustomTransactions = useCallback(() => {
    markLocalMutation();
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((transaction) => !transaction.custom),
    }));
  }, [markLocalMutation]);

  const reset = useCallback(() => {
    markLocalMutation();
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    setState(initialState());
  }, [markLocalMutation]);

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
