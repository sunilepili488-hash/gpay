import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import IconEditor from "@/components/demo/IconEditor";
import { DEFAULT_LAYOUT, mergeLayout } from "./layoutDefaults";
import { supabase, isSupabaseConfigured } from "../supabaseClient";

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
  // Appearance page edits are staged in draftLayout until the user presses Save.
  // null means normal immediate-save mode; an object means a draft session is active.
  const [draftLayout, setDraftLayout] = useState(null);
  const displayLayout = useMemo(
    () => (draftLayout === null ? layout : mergeLayout({ ...layout, ...draftLayout })),
    [layout, draftLayout]
  );
  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState(null);
  const loaded = useRef(false);
  const [storageReady, setStorageReady] = useState(false);
  const cloudReady = useRef(false);
  const lastCloudSnapshot = useRef("");

  const getSettingsSnapshot = useCallback(() => ({
    overrides,
    globalScale,
    profile,
    askPin,
    logo,
    appName,
    splashEnabled,
    layout,
  }), [overrides, globalScale, profile, askPin, logo, appName, splashEnabled, layout]);

  const applySettings = useCallback((settings) => {
    if (!settings || typeof settings !== "object") return;
    if (settings.overrides && typeof settings.overrides === "object") setOverrides(settings.overrides);
    if (Number(settings.globalScale) >= 0.5 && Number(settings.globalScale) <= 2) setGlobalScale(Number(settings.globalScale));
    if (settings.profile && typeof settings.profile === "object") setProfileState({ ...DEFAULT_PROFILE, ...settings.profile });
    if (typeof settings.askPin === "boolean") setAskPinState(settings.askPin);
    if (typeof settings.logo === "string") setLogoState(settings.logo);
    if (typeof settings.appName === "string") setAppNameState(settings.appName.trim().slice(0, 30) || "Pay");
    if (typeof settings.splashEnabled === "boolean") setSplashEnabledState(settings.splashEnabled);
    if (settings.layout && typeof settings.layout === "object") setLayoutState(mergeLayout(settings.layout));
    setDraftLayout(null);
  }, []);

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

  // Load shared customization from Supabase after local hydration. Local storage
  // remains a cache/fallback, while the cloud copy is authoritative across devices.
  useEffect(() => {
    if (!storageReady || !isSupabaseConfigured) {
      if (storageReady) cloudReady.current = true;
      return;
    }
    let active = true;
    const loadCloudSettings = async () => {
      const { data, error } = await supabase
        .from("app_customization_sync")
        .select("data, updated_at")
        .eq("id", "main")
        .maybeSingle();
      if (!active) return;
      if (error) {
        console.error("Supabase customization load failed:", error.message);
        cloudReady.current = true;
        return;
      }
      if (data?.data && typeof data.data === "object") {
        lastCloudSnapshot.current = JSON.stringify(data.data);
        applySettings(data.data);
      } else {
        const localSettings = {
          overrides,
          globalScale,
          profile,
          askPin,
          logo,
          appName,
          splashEnabled,
          layout,
        };
        const { error: insertError } = await supabase.from("app_customization_sync").upsert({
          id: "main",
          data: localSettings,
          updated_at: new Date().toISOString(),
        });
        if (insertError) console.error("Supabase customization initial save failed:", insertError.message);
        else lastCloudSnapshot.current = JSON.stringify(localSettings);
      }
      cloudReady.current = true;
    };
    loadCloudSettings();

    const applyRemote = async () => {
      const { data, error } = await supabase
        .from("app_customization_sync")
        .select("data, updated_at")
        .eq("id", "main")
        .maybeSingle();
      if (!active || error || !data?.data) return;
      const snapshot = JSON.stringify(data.data);
      if (snapshot !== lastCloudSnapshot.current) {
        lastCloudSnapshot.current = snapshot;
        applySettings(data.data);
      }
    };
    const channel = supabase
      .channel("app-settings-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "app_customization_sync", filter: "id=eq.main" }, applyRemote)
      .subscribe();
    const interval = window.setInterval(applyRemote, 5000);
    return () => {
      active = false;
      window.clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [storageReady, applySettings]);

  useEffect(() => {
    if (!storageReady || !cloudReady.current || !isSupabaseConfigured) return;
    const settings = getSettingsSnapshot();
    const snapshot = JSON.stringify(settings);
    if (snapshot === lastCloudSnapshot.current) return;
    const timeout = window.setTimeout(async () => {
      const { error } = await supabase.from("app_customization_sync").upsert({
        id: "main",
        data: settings,
        updated_at: new Date().toISOString(),
      });
      if (error) console.error("Supabase customization save failed:", error.message);
      else lastCloudSnapshot.current = snapshot;
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [storageReady, getSettingsSnapshot]);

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
      // Only committed settings are persisted locally. Draft slider movement stays preview-only.
      window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
    } catch {
      /* ignore */
    }
  }, [layout, storageReady]);

  const beginLayoutDraft = useCallback(() => setDraftLayout({}), []);
  const setLayout = useCallback((patch) => {
    if (draftLayout !== null) {
      setDraftLayout((prev) => ({ ...(prev || {}), ...patch }));
    } else {
      setLayoutState((prev) => ({ ...prev, ...patch }));
    }
  }, [draftLayout]);
  const saveLayout = useCallback((patch) => {
    setLayoutState((prev) => mergeLayout({ ...prev, ...(draftLayout || {}), ...(patch || {}) }));
    // Keep the draft session open so additional edits still require another Save.
    setDraftLayout({});
  }, [draftLayout]);
  const discardLayoutDraft = useCallback(() => setDraftLayout({}), []);
  const endLayoutDraft = useCallback(() => setDraftLayout(null), []);
  const hasPendingLayout = draftLayout !== null && Object.keys(draftLayout).length > 0;

  // Restores only the given layout keys to their defaults. In a draft session,
  // reset is previewed and will not persist until Save Changes is pressed.
  const resetLayoutSection = useCallback((keys) => {
    const patch = {};
    keys.forEach((key) => {
      patch[key] = JSON.parse(JSON.stringify(DEFAULT_LAYOUT[key]));
    });
    if (draftLayout !== null) setDraftLayout((prev) => ({ ...(prev || {}), ...patch }));
    else setLayoutState((prev) => ({ ...prev, ...patch }));
  }, [draftLayout]);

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
    setDraftLayout(null);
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
      setDraftLayout(null);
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
      displayLayout,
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
      saveLayout,
      beginLayoutDraft,
      discardLayoutDraft,
      endLayoutDraft,
      hasPendingLayout,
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
      displayLayout,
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
      saveLayout,
      beginLayoutDraft,
      discardLayoutDraft,
      endLayoutDraft,
      hasPendingLayout,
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
