import { useEffect, useState } from "react";

const STORAGE_KEY = "pay.moneyConfig.v1";
const EVENT_NAME = "pay:money-config-changed";

export const DEFAULT_MONEY_CONFIG = {
  accounts: [
    {
      id: "acc-sbi-1819",
      bankName: "State Bank of India",
      last4: "1819",
      accountType: "Savings account",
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
};

export function loadMoneyConfig() {
  if (typeof window === "undefined") return DEFAULT_MONEY_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MONEY_CONFIG;
    const parsed = JSON.parse(raw);
    return {
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : DEFAULT_MONEY_CONFIG.accounts,
      cibil: { ...DEFAULT_MONEY_CONFIG.cibil, ...(parsed.cibil || {}) },
    };
  } catch {
    return DEFAULT_MONEY_CONFIG;
  }
}

export function saveMoneyConfig(nextConfig) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextConfig));
    window.dispatchEvent(new Event(EVENT_NAME));
  } catch {
    // ignore storage quota errors
  }
}

export function useMoneyConfig() {
  const [config, setConfig] = useState(() => loadMoneyConfig());

  useEffect(() => {
    const sync = () => setConfig(loadMoneyConfig());
    window.addEventListener(EVENT_NAME, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT_NAME, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const updateConfig = (updater) => {
    const current = loadMoneyConfig();
    const next = typeof updater === "function" ? updater(current) : updater;
    saveMoneyConfig(next);
    setConfig(next);
  };

  return { config, updateConfig };
}