import { useEffect, useState } from "react";
import {
  fetchCloudConfig,
  isCloudSyncConfigured,
  upsertCloudConfig,
} from "@/lib/demo/supabaseConfig";

const STORAGE_KEY = "pay.moneyConfig.v1";
const CLOUD_KEY = "money_config";
const EVENT_NAME = "pay:money-config-changed";
const SYNC_EVENT_NAME = "pay:money-sync-status";
const POLL_INTERVAL_MS = 4000;
const FIRST_LOAD_TIMEOUT_MS = 2500;

export const DEFAULT_BALANCE_STYLE = {
  cardSideGap: 16,
  cardExtraHeight: 0,
  balanceWeight: 400,
  balanceSize: 36,
  balanceDarkness: 3,
  bankNameSize: 15,
  bankNameWeight: 500,
  historyGap: 28,
  showFooterLogo: true,
  footerLogoUrl: "",
  footerLogoSvg: "",
  footerLogoSize: 28,
  footerLogoOffsetY: 0,
};

export const DEFAULT_MONEY_CONFIG = {
  accounts: [
    {
      id: "acc-sbi-1819",
      bankName: "State Bank of India",
      last4: "1819",
      accountType: "Savings account",
      balance: "23780.50",
      logoUrl: "",
      color: "#1B85C7",
    },
  ],
  cibil: {
    enabled: true,
    title: "CIBIL score",
    subtitle: "No score yet",
    rightText: "Learn why",
  },
  pinUpiLogoUrl: "",
  balanceStyle: { ...DEFAULT_BALANCE_STYLE },
};

export function normalizeMoneyConfig(parsed) {
  if (!parsed || typeof parsed !== "object") {
    return DEFAULT_MONEY_CONFIG;
  }

  const accounts = Array.isArray(parsed.accounts)
    ? parsed.accounts.map((acc) => ({
        ...acc,
        balance: acc?.balance !== undefined ? String(acc.balance) : "23780.50",
      }))
    : DEFAULT_MONEY_CONFIG.accounts;

  return {
    accounts,
    cibil: { ...DEFAULT_MONEY_CONFIG.cibil, ...(parsed.cibil || {}) },
    pinUpiLogoUrl: typeof parsed.pinUpiLogoUrl === "string" ? parsed.pinUpiLogoUrl : "",
    balanceStyle: {
      ...DEFAULT_BALANCE_STYLE,
      ...(parsed.balanceStyle || {}),
    },
  };
}

export function loadMoneyConfig() {
  if (typeof window === "undefined") return DEFAULT_MONEY_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MONEY_CONFIG;
    return normalizeMoneyConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_MONEY_CONFIG;
  }
}

export function saveMoneyConfig(nextConfig) {
  if (typeof window === "undefined") return;
  try {
    const normalized = normalizeMoneyConfig(nextConfig);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore storage quota errors
  }
}

// --- Shared Cloud Sync Manager ---
let activeSubscribers = 0;
let pollTimer = null;
let inFlightFetch = null;
let initialSyncDone = false;
let lastAppliedUpdatedAt = "";
let lastAppliedTs = 0;

let syncState = {
  status: isCloudSyncConfigured() ? "idle" : "local-only",
  lastSyncedAt: null,
  error: "",
};

function setSyncState(patch) {
  syncState = { ...syncState, ...patch };
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(SYNC_EVENT_NAME));
  }
}

export function pullMoneyConfigFromCloud() {
  if (typeof window === "undefined" || !isCloudSyncConfigured()) {
    initialSyncDone = true;
    return Promise.resolve(null);
  }
  if (inFlightFetch) return inFlightFetch;

  let firstLoadTimer = null;
  if (!initialSyncDone) {
    firstLoadTimer = window.setTimeout(() => {
      if (!initialSyncDone) {
        initialSyncDone = true;
        setSyncState({
          status: "error",
          error: "Slow network — showing saved data",
        });
      }
    }, FIRST_LOAD_TIMEOUT_MS);
  }

  inFlightFetch = fetchCloudConfig(CLOUD_KEY)
    .then((row) => {
      if (firstLoadTimer) {
        window.clearTimeout(firstLoadTimer);
        firstLoadTimer = null;
      }

      if (row && row.value) {
        const rowUpdatedAt = String(row.updated_at || "");
        const rowTs = rowUpdatedAt ? Date.parse(rowUpdatedAt) || 0 : 0;

        if (rowUpdatedAt !== lastAppliedUpdatedAt && rowTs >= lastAppliedTs) {
          lastAppliedUpdatedAt = rowUpdatedAt;
          lastAppliedTs = rowTs;
          saveMoneyConfig(row.value);
        }
      }

      initialSyncDone = true;
      setSyncState({
        status: "synced",
        lastSyncedAt: row?.updated_at ? String(row.updated_at) : new Date().toISOString(),
        error: "",
      });
      return row;
    })
    .catch((err) => {
      if (firstLoadTimer) {
        window.clearTimeout(firstLoadTimer);
        firstLoadTimer = null;
      }

      initialSyncDone = true;
      setSyncState({
        status: "error",
        error: err?.message || "Could not sync from cloud",
      });
      return null;
    })
    .finally(() => {
      if (firstLoadTimer) {
        window.clearTimeout(firstLoadTimer);
      }
      inFlightFetch = null;
    });

  return inFlightFetch;
}

function handleVisibilityOrFocus() {
  if (document.visibilityState === "visible" && navigator.onLine !== false) {
    pullMoneyConfigFromCloud();
  }
}

function startCloudSync() {
  if (typeof window === "undefined" || !isCloudSyncConfigured()) return;
  activeSubscribers += 1;
  if (activeSubscribers > 1) return;

  pullMoneyConfigFromCloud();

  pollTimer = window.setInterval(() => {
    if (document.visibilityState === "visible" && navigator.onLine !== false) {
      pullMoneyConfigFromCloud();
    }
  }, POLL_INTERVAL_MS);

  window.addEventListener("visibilitychange", handleVisibilityOrFocus);
  window.addEventListener("focus", handleVisibilityOrFocus);
  window.addEventListener("online", handleVisibilityOrFocus);
}

function stopCloudSync() {
  if (typeof window === "undefined" || !isCloudSyncConfigured()) return;
  activeSubscribers = Math.max(0, activeSubscribers - 1);
  if (activeSubscribers > 0) return;

  if (pollTimer) {
    window.clearInterval(pollTimer);
    pollTimer = null;
  }
  window.removeEventListener("visibilitychange", handleVisibilityOrFocus);
  window.removeEventListener("focus", handleVisibilityOrFocus);
  window.removeEventListener("online", handleVisibilityOrFocus);
}

export async function saveMoneyConfigToCloud(nextConfig) {
  const normalized = normalizeMoneyConfig(nextConfig);
  initialSyncDone = true;
  saveMoneyConfig(normalized);

  if (!isCloudSyncConfigured()) {
    return {
      ok: true,
      synced: false,
      reason: "Supabase env vars missing — saved on this device only",
    };
  }

  setSyncState({ status: "saving", error: "" });
  try {
    const saved = await upsertCloudConfig(CLOUD_KEY, normalized);
    const updatedAt = String(saved?.updated_at || new Date().toISOString());
    lastAppliedUpdatedAt = updatedAt;
    lastAppliedTs = Date.parse(updatedAt) || Date.now();
    setSyncState({ status: "synced", lastSyncedAt: updatedAt, error: "" });
    return { ok: true, synced: true, updatedAt };
  } catch (err) {
    const msg = err?.message || "Cloud save failed";
    setSyncState({ status: "error", error: msg });
    return { ok: false, synced: false, error: msg };
  }
}

export function findMoneyAccount(accountKey, accountsList) {
  const list =
    Array.isArray(accountsList) && accountsList.length > 0
      ? accountsList
      : loadMoneyConfig().accounts;

  if (!list.length) return DEFAULT_MONEY_CONFIG.accounts[0];
  if (!accountKey) return list[0];

  return list.find((a) => a.id === accountKey || a.last4 === accountKey) || list[0];
}

export function formatIndianBalance(rawValue) {
  const num = Number(String(rawValue ?? "0").replace(/,/g, ""));
  if (Number.isNaN(num)) return "₹0.00";
  return `₹${num.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function sanitizeBalanceInput(raw) {
  const cleaned = String(raw || "").replace(/[^\d.]/g, "");
  const parts = cleaned.split(".");
  const intPart = (parts[0] || "").slice(0, 7);
  if (parts.length > 1) {
    return `${intPart}.${parts.slice(1).join("").slice(0, 2)}`;
  }
  return intPart;
}

export function useMoneyConfig() {
  const [config, setConfig] = useState(() =>
    typeof window !== "undefined" && initialSyncDone
      ? loadMoneyConfig()
      : DEFAULT_MONEY_CONFIG
  );
  const [isReady, setIsReady] = useState(() =>
    typeof window !== "undefined" && initialSyncDone
  );
  const [sync, setSync] = useState(() => syncState);

  useEffect(() => {
    const syncConfig = () => setConfig(loadMoneyConfig());
    const syncMeta = () => {
      setSync({ ...syncState });
      if (initialSyncDone) {
        setConfig(loadMoneyConfig());
        setIsReady(true);
      }
    };

    window.addEventListener(EVENT_NAME, syncConfig);
    window.addEventListener(SYNC_EVENT_NAME, syncMeta);
    window.addEventListener("storage", syncConfig);

    if (!isCloudSyncConfigured()) {
      initialSyncDone = true;
      setConfig(loadMoneyConfig());
      setIsReady(true);
    } else {
      setConfig(loadMoneyConfig());
      if (initialSyncDone) {
        setIsReady(true);
      }
      startCloudSync();
    }

    return () => {
      window.removeEventListener(EVENT_NAME, syncConfig);
      window.removeEventListener(SYNC_EVENT_NAME, syncMeta);
      window.removeEventListener("storage", syncConfig);
      stopCloudSync();
    };
  }, []);

  const updateConfig = (updater) => {
    const current = loadMoneyConfig();
    const next = typeof updater === "function" ? updater(current) : updater;
    saveMoneyConfig(next);
    setConfig(normalizeMoneyConfig(next));
  };

  return {
    config,
    isReady,
    updateConfig,
    saveConfig: saveMoneyConfigToCloud,
    syncStatus: sync.status,
    lastSyncedAt: sync.lastSyncedAt,
    syncError: sync.error,
    isCloudReady: isCloudSyncConfigured(),
    refreshFromCloud: pullMoneyConfigFromCloud,
  };
}
