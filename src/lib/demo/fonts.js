// Font list + loading helpers. Fonts are plain family names saved with the
// layout, so they survive reloads and the customization export.

export const SYSTEM_FONT = "System";

export const FONT_OPTIONS = [
  { id: "Roboto", stack: 'Roboto, "Helvetica Neue", Arial, sans-serif', google: "Roboto" },
  { id: "Poppins", stack: 'Poppins, Roboto, Arial, sans-serif', google: "Poppins" },
  { id: "Inter", stack: 'Inter, Roboto, Arial, sans-serif', google: "Inter" },
  { id: "Montserrat", stack: 'Montserrat, Roboto, Arial, sans-serif', google: "Montserrat" },
  { id: "Nunito", stack: 'Nunito, Roboto, Arial, sans-serif', google: "Nunito" },
  { id: "Playfair Display", stack: '"Playfair Display", Georgia, serif', google: "Playfair+Display" },
  { id: "Roboto Mono", stack: '"Roboto Mono", "Courier New", monospace', google: "Roboto+Mono" },
  { id: "Noto Sans Devanagari", stack: '"Noto Sans Devanagari", Roboto, Arial, sans-serif', google: "Noto+Sans+Devanagari" },
  { id: SYSTEM_FONT, stack: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif', google: "" },
];

const loadedIds = new Set();
const googleExtras = new Set();

export function fontStack(id) {
  const found = FONT_OPTIONS.find((font) => font.id === id);
  if (found) return found.stack;
  if (!id) return 'Roboto, "Helvetica Neue", Arial, sans-serif';
  return `"${id}", Roboto, "Helvetica Neue", Arial, sans-serif`;
}

export function loadFontFamily(id) {
  if (typeof document === "undefined" || !id) return;
  if (loadedIds.has(id)) return;
  const found = FONT_OPTIONS.find((font) => font.id === id);
  const family = found ? found.google : googleExtras.has(id) ? id.split(" ").join("+") : "";
  if (!family) return;
  loadedIds.add(id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?family=${family}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}

// A family typed by hand is assumed to live on Google Fonts.
export function requestGoogleFamily(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return;
  googleExtras.add(trimmed);
  loadFontFamily(trimmed);
}

// Registers an uploaded .ttf/.otf/.woff2 file as a real font face.
export async function registerCustomFont(name, dataUrl) {
  if (typeof document === "undefined" || !name || !dataUrl) return false;
  try {
    const face = new FontFace(name, `url(${dataUrl})`);
    await face.load();
    document.fonts.add(face);
    return true;
  } catch {
    return false;
  }
}

export function fontNameFromFile(fileName) {
  const base = String(fileName || "Custom font").replace(/\.[^.]+$/, "");
  return base.replace(/[^A-Za-z0-9 ]/g, "").trim() || "Custom font";
}
