import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import IconEditor from "@/components/demo/IconEditor";
import { DEFAULT_LAYOUT, mergeLayout } from "./layoutDefaults";

const OVERRIDES_KEY = "pay.iconOverrides";
const SCALE_KEY = "pay.globalIconScale";
const PROFILE_KEY = "pay.profile";
const ASKPIN_KEY = "pay.askPin";
const LAYOUT_KEY = "pay.layout";
const LOGO_KEY = "pay.logo";
const APP_NAME_KEY = "pay.appName";
const SPLASH_KEY = "pay.splashEnabled";

export const DEFAULT_PROFILE = {
  name: "User",
  upiId: "demouser@demobank",
  phone: "8812198142",
  photo: "",
};

const CustomizeContext = createContext(null);

export function CustomizeProvider({ children }) {
  const [overrides, setOverrides] = useState({});
  const [globalScale, setGlobalScale] = useState(1);
  const [profile, setProfileState] = useState(DEFAULT_PROFILE);
  const [askPin, setAskPinState] = useState(false);
  const [logo, setLogoState] = useState("");
  const [appName, setAppNameState] = useState("Pay");
  const [splashEnabled, setSplashEnabledState] = useState(false);
  const [layout, setLayoutState] = useState(DEFAULT_LAYOUT);
  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState(null);
  const loaded = useRef(false);
  const [storageReady, setStorageReady] = useState(false);

  useEffect(() => {
    try {
      const rawOverrides = window.localStorage.getItem(OVERRIDES_KEY);
      if (rawOverrides) setOverrides(JSON.parse(rawOverrides) || {});
      const rawScale = Number(window.localStorage.getItem(SCALE_KEY));
      if (rawScale >= 0.5 && rawScale <= 2) setGlobalScale(rawScale);
      const rawProfile = window.localStorage.getItem(PROFILE_KEY);
      if (rawProfile) setProfileState({ ...DEFAULT_PROFILE, ...JSON.parse(rawProfile) });
      setAskPinState(window.localStorage.getItem(ASKPIN_KEY) === "true");
      setLogoState(window.localStorage.getItem(LOGO_KEY) || "");
      setAppNameState((window.localStorage.getItem(APP_NAME_KEY) || "Pay").trim() || "Pay");
      setSplashEnabledState(window.localStorage.getItem(SPLASH_KEY) === "true");
      const rawLayout = window.localStorage.getItem(LAYOUT_KEY);
      if (rawLayout) setLayoutState(mergeLayout(JSON.parse(rawLayout)));
    } catch {
      /* corrupt storage: keep defaults */
    }
    loaded.current = true;
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {
      /* ignore */
    }
  }, [overrides, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(SCALE_KEY, String(globalScale));
    } catch {
      /* ignore */
    }
  }, [globalScale, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {
      /* ignore */
    }
  }, [profile, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(ASKPIN_KEY, String(askPin));
    } catch {
      /* ignore */
    }
  }, [askPin, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      if (logo) window.localStorage.setItem(LOGO_KEY, logo);
      else window.localStorage.removeItem(LOGO_KEY);
    } catch {
      /* ignore */
    }
  }, [logo, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(APP_NAME_KEY, appName.trim() || "Pay");
    } catch {
      /* ignore */
    }
  }, [appName, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(SPLASH_KEY, String(splashEnabled));
      document.documentElement.dataset.splashOff = splashEnabled ? "false" : "true";
    } catch {
      /* ignore */
    }
  }, [splashEnabled, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
    } catch {
      /* ignore */
    }
  }, [layout, storageReady]);

  const setLayout = useCallback((patch) => {
    setLayoutState((prev) => ({ ...prev, ...patch }));
  }, []);

  // Restores only the given layout keys to their defaults.
  const resetLayoutSection = useCallback((keys) => {
    setLayoutState((prev) => {
      const next = { ...prev };
      keys.forEach((key) => {
        next[key] = JSON.parse(JSON.stringify(DEFAULT_LAYOUT[key]));
      });
      return next;
    });
  }, []);

  const setOverride = useCallback((id, patch) => {
    setOverrides((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  }, []);

  const replaceOverride = useCallback((id, value) => {
    setOverrides((prev) => {
      const next = { ...prev };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  }, []);

  const resetIcon = useCallback((id) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const setProfile = useCallback((patch) => {
    setProfileState((prev) => ({ ...prev, ...patch }));
  }, []);

  const openEditor = useCallback((id, label) => setEditing({ id, label }), []);
  const closeEditor = useCallback(() => setEditing(null), []);

  const resetIcons = useCallback(() => {
    setOverrides({});
    setGlobalScale(1);
  }, []);

  const resetAll = useCallback(() => {
    setOverrides({});
    setGlobalScale(1);
    setProfileState(DEFAULT_PROFILE);
    setAskPinState(false);
    setLogoState("");
    setAppNameState("Pay");
    setSplashEnabledState(false);
    setLayoutState(DEFAULT_LAYOUT);
  }, []);

  const exportCustomization = useCallback(() => {
    const payload = { version: 5, overrides, globalScale, profile, askPin, layout, logo, appName, splashEnabled };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "pay-customization.json";
    link.click();
    URL.revokeObjectURL(url);
  }, [overrides, globalScale, profile, askPin, layout, logo, appName, splashEnabled]);

  const importCustomization = useCallback((json) => {
    const parsed = JSON.parse(json);
    if (parsed && typeof parsed === "object") {
      if (parsed.overrides && typeof parsed.overrides === "object") setOverrides(parsed.overrides);
      if (Number(parsed.globalScale) >= 0.5) setGlobalScale(Number(parsed.globalScale));
      if (parsed.profile) setProfileState({ ...DEFAULT_PROFILE, ...parsed.profile });
      if (typeof parsed.askPin === "boolean") setAskPinState(parsed.askPin);
      if (typeof parsed.logo === "string") setLogoState(parsed.logo);
      if (typeof parsed.appName === "string") setAppNameState(parsed.appName.trim().slice(0, 30) || "Pay");
      if (typeof parsed.splashEnabled === "boolean") setSplashEnabledState(parsed.splashEnabled);
      if (parsed.layout) setLayoutState(mergeLayout(parsed.layout));
      return true;
    }
    return false;
  }, []);

  const setSplashEnabled = useCallback((value) => {
    const enabled = Boolean(value);
    setSplashEnabledState(enabled);
    try {
      window.localStorage.setItem(SPLASH_KEY, String(enabled));
      document.documentElement.dataset.splashOff = enabled ? "false" : "true";
      if (enabled) window.location.reload();
    } catch {
      /* state still updates for this session */
    }
  }, []);

  const setAppName = useCallback((value) => setAppNameState(String(value || "").slice(0, 30)), []);

  const value = useMemo(
    () => ({
      overrides,
      globalScale,
      profile,
      askPin,
      layout,
      logo,
      appName,
      splashEnabled,
      setSplashEnabled,
      setAppName,
      editMode,
      editing,
      setLogo: setLogoState,
      setOverride,
      replaceOverride,
      resetIcon,
      resetIcons,
      setGlobalScale,
      setLayout,
      resetLayoutSection,
      setProfile,
      setAskPin: setAskPinState,
      setEditMode,
      openEditor,
      closeEditor,
      resetAll,
      exportCustomization,
      importCustomization,
    }),
    [
      overrides,
      globalScale,
      profile,
      askPin,
      layout,
      logo,
      appName,
      splashEnabled,
      setSplashEnabled,
      setAppName,
      editMode,
      editing,
      setOverride,
      replaceOverride,
      resetIcon,
      resetIcons,
      setLayout,
      resetLayoutSection,
      setProfile,
      openEditor,
      closeEditor,
      resetAll,
      exportCustomization,
      importCustomization,
    ]
  );

  return (
    <CustomizeContext.Provider value={value}>
      {children}
      <IconEditor />
    </CustomizeContext.Provider>
  );
}

export function useCustomize() {
  const ctx = useContext(CustomizeContext);
  if (!ctx) throw new Error("useCustomize must be used inside CustomizeProvider");
  return ctx;
}
