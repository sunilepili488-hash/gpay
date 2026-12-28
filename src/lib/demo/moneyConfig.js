import { useEffect, useState } from "react";

const STORAGE_KEY = "pay.moneyConfig.v1";
const EVENT_NAME = "pay:money-config-changed";

export const DEFAULT_BALANCE_STYLE = {
  cardSideGap: 16,
  cardExtraHeight: 0,
  balanceWeight: 400,
  historyGap: 28,
  showFooterLogo: true,
  footerLogoUrl: "",
  footerLogoSvg: "",
  footerLogoSize: 28,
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

export function loadMoneyConfig() {
  if (typeof window === "undefined") return DEFAULT_MONEY_CONFIG;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MONEY_CONFIG;
    const parsed = JSON.parse(raw);
    const accounts = Array.isArray(parsed.accounts)
      ? parsed.accounts.map((acc) => ({
          ...acc,
          balance: acc.balance !== undefined ? String(acc.balance) : "23780.50",
        }))
      : DEFAULT_MONEY_CONFIG.accounts;
    return {
      accounts,
      cibil: { ...DEFAULT_MONEY_CONFIG.cibil, ...(parsed.cibil || {}) },
      pinUpiLogoUrl: parsed.pinUpiLogoUrl || "",
      balanceStyle: {
        ...DEFAULT_BALANCE_STYLE,
        ...(parsed.balanceStyle || {}),
      },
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

export function findMoneyAccount(accountKey, accountsList) {
  const list =
    Array.isArray(accountsList) && accountsList.length > 0
      ? accountsList
      : loadMoneyConfig().accounts;

  if (!list.length) return DEFAULT_MONEY_CONFIG.accounts[0];
  if (!accountKey) return list[0];

  return (
    list.find((a) => a.id === accountKey || a.last4 === accountKey) || list[0]
  );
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
