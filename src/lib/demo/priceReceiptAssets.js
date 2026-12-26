import { svgToDataUrl } from "./svg";

export const PRICE_RECEIPT_ASSETS_KEY = "pay.transaction-receipt-assets.v2";

export function transactionReceiptAssetKey(transactionId) {
  return `transaction:${String(transactionId || "")}`;
}

export function readPriceReceiptAssets() {
  if (typeof window === "undefined") return {};
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PRICE_RECEIPT_ASSETS_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

export function getTransactionReceiptAsset(transactionId) {
  if (!transactionId) return "";
  return readPriceReceiptAssets()[transactionReceiptAssetKey(transactionId)]?.dataUrl || "";
}

export function saveTransactionReceiptAsset(transactionId, dataUrl, fileName = "") {
  if (typeof window === "undefined" || !transactionId) return false;
  const all = readPriceReceiptAssets();
  all[transactionReceiptAssetKey(transactionId)] = { dataUrl, fileName, updatedAt: Date.now() };
  try {
    window.localStorage.setItem(PRICE_RECEIPT_ASSETS_KEY, JSON.stringify(all));
    return true;
  } catch {
    return false;
  }
}

export function removeTransactionReceiptAsset(transactionId) {
  if (typeof window === "undefined" || !transactionId) return;
  const all = readPriceReceiptAssets();
  delete all[transactionReceiptAssetKey(transactionId)];
  try { window.localStorage.setItem(PRICE_RECEIPT_ASSETS_KEY, JSON.stringify(all)); } catch { /* storage unavailable */ }
}

export async function fileToPriceReceiptDataUrl(file) {
  if (!file) throw new Error("Choose an image or SVG file.");
  if (file.size > 1.5 * 1024 * 1024) throw new Error("File must be smaller than 1.5 MB.");
  const isSvg = file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg");
  if (isSvg) {
    const code = await file.text();
    const dataUrl = svgToDataUrl(code);
    if (!dataUrl) throw new Error("This SVG file is invalid.");
    return dataUrl;
  }
  if (!file.type.startsWith("image/")) throw new Error("Choose a PNG, JPG, WEBP or SVG image.");
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Could not read this image."));
    reader.readAsDataURL(file);
  });
}
