
// Layout + appearance settings. Everything here is saved in localStorage and
// included in the customization export.

export const DEFAULT_BANNER = {
  id: "b1",
  heading: "20% cashback",
  subtitle: "On your 1st payment",
  cta: "Claim now",
  showArt: true,
  image: "",
  enabled: true,
};

export const DEFAULT_LAYOUT = {
  chipGap: 16,
  bottomSpace: 24,

  sendMoney: {
    circle: 60,
    letter: 18,
    label: 15,
  },

  sections: {
    bills: 60,
    cards: 64,
    travel: 64,
    offers: 64,
    iconBills: 24,
    iconCards: 26,
    iconTravel: 26,
    iconOffers: 26,
  },

  iconSizes: {
    mainActions: 30,
  },

  bannerHeight: 220,
  bannerArtSize: 100,

  bannerHeader: {
    searchY: -8,
    profileY: -8,
    profileSize: 40,
    profileX: 0,
    searchHeight: 52,
  },

  searchPhrases: [
    "Pay by name or phone number",
    "Pay friends and merchants",
    "Pay anyone on UPI",
  ],

  searchInterval: 2.5,

  txList: {
    avatar: 56,
    letter: 20,
    gap: 16,
    name: 18,
    amount: 18,
    date: 14,
    nameFont: "Roboto",
    amountFont: "Roboto",
  },

  // Chat layout and contact header settings.
  chat: {
    width: 62,
    padding: 20,
    amount: 40,
    title: 20,
    status: 17,
    radius: 28,
    gap: 24,

    // Contact header customization.
    headerAvatar: 44,
    headerNameSize: 18,
    headerPhoneSize: 13,

    amountFont: "Roboto",
    textFont: "Roboto",
    bg: "#FFFFFF",

    // Permanently sharp header corners.
    appBarRadius: 0,
  },

  money: {
    bannerHeight: 190,
    bannerTitle: "Money",
    bannerTitleSize: 44,
    bannerTitleY: 0,
    bannerImage: "",
    rowHeight: 76,
    textScale: 100,
    sectionTitle: 30,
  },

  you: {
    textScale: 100,
    iconScale: 100,
  },

  fonts: {
    body: "Roboto",
    customName: "",
    customData: "",
  },

  receipt: {
    image: "",
    avatar: 96,
    avatarLetter: 40,

    heading: {
      text: "To",
      size: 18,
      font: "Roboto",
      weight: 400,
      color: "#1F1F1F",
    },

    amount: {
      size: 56,
      font: "Roboto",
      weight: 500,
      color: "#1F1F1F",
    },

    status: {
      text: "Completed ()",
      size: 16,
      font: "Roboto",
      weight: 400,
      color: "#1F1F1F",
    },

    date: {
      size: 16,
      font: "Roboto",
      weight: 500,
      color: "#1F1F1F",
    },

    cardText: {
      size: 15,
      font: "Roboto",
    },

    actionHeight: 40,
    actionText: 14,
    extraRows: [],
  },

  applyToBalance: false,
  bannerFit: "cover",
  bannerColor: "",

  banners: [DEFAULT_BANNER],
};

export const TILE_MIN = 44;
export const TILE_MAX = 80;

export const ICON_MIN = 16;
export const ICON_MAX = 44;

export const LETTER_MIN = 12;
export const LETTER_MAX = 40;

export const LABEL_MIN = 11;
export const LABEL_MAX = 18;

export const ACTION_MIN = 18;
export const ACTION_MAX = 40;

export const CIRCLE_MIN = 44;
export const CIRCLE_MAX = 84;

// Chat header customization limits.
export const CHAT_AVATAR_MIN = 28;
export const CHAT_AVATAR_MAX = 64;

export const CHAT_NAME_MIN = 12;
export const CHAT_NAME_MAX = 26;

export const CHAT_PHONE_MIN = 10;
export const CHAT_PHONE_MAX = 20;

export function clamp(value, min, max) {
  const n = Number(value);

  if (!Number.isFinite(n)) return min;

  return Math.min(max, Math.max(min, n));
}

function deepMerge(base, saved) {
  if (Array.isArray(base)) {
    return Array.isArray(saved) ? saved : base;
  }

  if (base && typeof base === "object") {
    const out = { ...base };

    if (saved && typeof saved === "object") {
      Object.keys(saved).forEach((key) => {
        out[key] =
          key in base
            ? deepMerge(base[key], saved[key])
            : saved[key];
      });
    }

    return out;
  }

  return saved === undefined ? base : saved;
}

// Merges saved layout over defaults so new settings always exist.
export function mergeLayout(saved) {
  const source =
    saved && typeof saved === "object" ? saved : {};

  const merged = deepMerge(DEFAULT_LAYOUT, source);

  const banners =
    Array.isArray(source.banners) && source.banners.length
      ? source.banners
          .filter((b) => b && typeof b === "object")
          .map((b, i) => ({
            ...DEFAULT_BANNER,
            id: b.id || `b${i + 1}`,
            ...b,
          }))
      : DEFAULT_LAYOUT.banners;

  const phrases =
    Array.isArray(source.searchPhrases) && source.searchPhrases.length
      ? source.searchPhrases
          .filter(
            (p) => typeof p === "string" && p.trim()
          )
          .slice(0, 5)
      : DEFAULT_LAYOUT.searchPhrases;

  const extraRows = Array.isArray(merged.receipt.extraRows)
    ? merged.receipt.extraRows
        .filter((row) => row && typeof row === "object")
        .slice(0, 6)
        .map((row, i) => ({
          id: row.id || `row${i + 1}`,
          label: String(row.label || ""),
          value: String(row.value || ""),
        }))
    : [];

  // Keep chat header dimensions within allowed limits.
  const chat = {
    ...merged.chat,

    headerAvatar: clamp(
      merged.chat.headerAvatar,
      CHAT_AVATAR_MIN,
      CHAT_AVATAR_MAX
    ),

    headerNameSize: clamp(
      merged.chat.headerNameSize,
      CHAT_NAME_MIN,
      CHAT_NAME_MAX
    ),

    headerPhoneSize: clamp(
      merged.chat.headerPhoneSize,
      CHAT_PHONE_MIN,
      CHAT_PHONE_MAX
    ),

    // Force sharp corners even if an older setting saved a radius.
    appBarRadius: 0,
  };

  return {
    ...merged,
    chat,

    searchPhrases: phrases.length
      ? phrases
      : DEFAULT_LAYOUT.searchPhrases,

    banners: banners.length
      ? banners
      : DEFAULT_LAYOUT.banners,

    receipt: {
      ...merged.receipt,
      extraRows,
    },
  };
}
