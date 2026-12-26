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

const CLIENT_ID =
  typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `client_${Date.now()}_${Math.random().toString(36).slice(2)}`;

function stripSyncMeta(obj) {
  if (!obj || typeof obj !== "object") return obj;
  const { _sync, ...rest } = obj;
  return rest;
}

export const DEFAULT_PROFILE = {
  name: "User",
  upiId: "demouser@demobank",
  phone: "8812198142",
  photo: "",
};

const CustomizeContext = createContext(null);

export function CustomizeProvider({ children }) {
  const [overrides, setOverrides] = useState({});
  const [globalScale, setGlobalScaleState] = useState(1);
  const [profile, setProfileState] = useState(DEFAULT_PROFILE);
  const [askPin, setAskPinState] = useState(false);
  const [logo, setLogoState] = useState("");
  const [appName, setAppNameState] = useState("Pay");
  const [splashEnabled, setSplashEnabledState] = useState(false);
  const [layout, setLayoutState] = useState(DEFAULT_LAYOUT);

  // Appearance page edits are staged until Save is pressed.
  const [draftLayout, setDraftLayout] = useState(null);

  const displayLayout = useMemo(
    () => (draftLayout === null ? layout : mergeLayout({ ...layout, ...draftLayout })),
    [layout, draftLayout]
  );

  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState(null);
  const loaded = useRef(false);
  const [storageReady, setStorageReady] = useState(false);

  // Sync control refs to prevent race conditions, echoes, and jumping values
  const cloudReady = useRef(false);
  const lastCloudSnapshot = useRef("");
  const savingRef = useRef(false);
  const needsResaveRef = useRef(false);
  const saveTimerRef = useRef(null);
  const lastLocalMutationAtRef = useRef(0);
  const ignoreNextAutoSaveRef = useRef(false);

  const layoutRef = useRef(layout);
  layoutRef.current = layout;

  const draftLayoutRef = useRef(draftLayout);
  draftLayoutRef.current = draftLayout;

  const markLocalMutation = useCallback(() => {
    lastLocalMutationAtRef.current = Date.now();
  }, []);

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

  const latestSettingsRef = useRef(getSettingsSnapshot());
  latestSettingsRef.current = getSettingsSnapshot();

  const applySettings = useCallback((rawSettings, { preserveDraft = false } = {}) => {
    const settings = stripSyncMeta(rawSettings);
    if (!settings || typeof settings !== "object") return;

    if (settings.overrides && typeof settings.overrides === "object") setOverrides(settings.overrides);
    if (Number(settings.globalScale) >= 0.5 && Number(settings.globalScale) <= 2) {
      setGlobalScaleState(Number(settings.globalScale));
    }
    if (settings.profile && typeof settings.profile === "object") {
      setProfileState({ ...DEFAULT_PROFILE, ...settings.profile });
    }
    if (typeof settings.askPin === "boolean") setAskPinState(settings.askPin);
    if (typeof settings.logo === "string") setLogoState(settings.logo);
    if (typeof settings.appName === "string") {
      setAppNameState(settings.appName.trim().slice(0, 30) || "Pay");
    }
    if (typeof settings.splashEnabled === "boolean") setSplashEnabledState(settings.splashEnabled);
    if (settings.layout && typeof settings.layout === "object") {
      const merged = mergeLayout(settings.layout);
      layoutRef.current = merged;
      setLayoutState(merged);
    }

    if (!preserveDraft) {
      setDraftLayout(null);
    }
  }, []);

  // Serialized cloud save: only 1 upsert runs at a time, and latest state always wins.
  const flushCloudSave = useCallback(async (overrideSettings = null) => {
    if (!storageReady || !cloudReady.current || !isSupabaseConfigured) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    if (overrideSettings) {
      latestSettingsRef.current = overrideSettings;
    }

    if (savingRef.current) {
      needsResaveRef.current = true;
      return;
    }

    const settings = latestSettingsRef.current;
    if (!settings) return;

    const snapshot = JSON.stringify(settings);
    if (snapshot === lastCloudSnapshot.current) return;

    savingRef.current = true;
    needsResaveRef.current = false;
    lastCloudSnapshot.current = snapshot;

    try {
      const { error } = await supabase.from("app_customization_sync").upsert({
        id: "main",
        data: {
          ...settings,
          _sync: {
            clientId: CLIENT_ID,
            ts: Date.now(),
          },
        },
        updated_at: new Date().toISOString(),
      });

      if (error) {
        console.error("Supabase customization save failed:", error.message);
        lastCloudSnapshot.current = "";
      }
    } finally {
      savingRef.current = false;
      if (needsResaveRef.current) {
        needsResaveRef.current = false;
        flushCloudSave();
      }
    }
  }, [storageReady]);

  // Local hydration
  useEffect(() => {
    try {
      const rawOverrides = window.localStorage.getItem(OVERRIDES_KEY);
      if (rawOverrides) setOverrides(JSON.parse(rawOverrides) || {});

      const rawScale = Number(window.localStorage.getItem(SCALE_KEY));
      if (rawScale >= 0.5 && rawScale <= 2) setGlobalScaleState(rawScale);

      const rawProfile = window.localStorage.getItem(PROFILE_KEY);
      if (rawProfile) setProfileState({ ...DEFAULT_PROFILE, ...JSON.parse(rawProfile) });

      setAskPinState(window.localStorage.getItem(ASKPIN_KEY) === "true");
      setLogoState(window.localStorage.getItem(LOGO_KEY) || "");
      setAppNameState((window.localStorage.getItem(APP_NAME_KEY) || "Pay").trim() || "Pay");
      setSplashEnabledState(window.localStorage.getItem(SPLASH_KEY) === "true");

      const rawLayout = window.localStorage.getItem(LAYOUT_KEY);
      if (rawLayout) {
        const merged = mergeLayout(JSON.parse(rawLayout));
        layoutRef.current = merged;
        setLayoutState(merged);
      }
    } catch {
      // Corrupt storage: keep defaults.
    }

    loaded.current = true;
    setStorageReady(true);
  }, []);

  // Load shared customization from Supabase after local hydration.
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
        // If user already started editing before initial cloud load finished, don't overwrite.
        if (lastLocalMutationAtRef.current === 0) {
          const clean = stripSyncMeta(data.data);
          lastCloudSnapshot.current = JSON.stringify(clean);
          ignoreNextAutoSaveRef.current = true;
          applySettings(clean, { preserveDraft: draftLayoutRef.current !== null });
        }
      } else {
        const localSettings = latestSettingsRef.current;
        const { error: insertError } = await supabase.from("app_customization_sync").upsert({
          id: "main",
          data: {
            ...localSettings,
            _sync: {
              clientId: CLIENT_ID,
              ts: Date.now(),
            },
          },
          updated_at: new Date().toISOString(),
        });

        if (insertError) {
          console.error("Supabase customization initial save failed:", insertError.message);
        } else {
          lastCloudSnapshot.current = JSON.stringify(localSettings);
        }
      }

      cloudReady.current = true;
    };

    loadCloudSettings();

    const applyRemote = async (payload) => {
      if (!active) return;

      // Never overwrite while a local save is running or right after a local edit.
      if (savingRef.current || needsResaveRef.current) return;
      if (Date.now() - lastLocalMutationAtRef.current < 2500) return;

      let remoteData = payload?.new?.data;
      if (!remoteData || typeof remoteData !== "object") {
        const { data, error } = await supabase
          .from("app_customization_sync")
          .select("data, updated_at")
          .eq("id", "main")
          .maybeSingle();

        if (!active || error || !data?.data) return;
        remoteData = data.data;
      }

      // Ignore echoes triggered by this same tab/client.
      if (remoteData?._sync?.clientId === CLIENT_ID) return;

      // Re-check in case user edited while fetching.
      if (savingRef.current || needsResaveRef.current) return;
      if (Date.now() - lastLocalMutationAtRef.current < 2500) return;

      const cleanRemote = stripSyncMeta(remoteData);
      const snapshot = JSON.stringify(cleanRemote);
      if (snapshot !== lastCloudSnapshot.current) {
        lastCloudSnapshot.current = snapshot;
        ignoreNextAutoSaveRef.current = true;
        applySettings(cleanRemote, { preserveDraft: true });
      }
    };

    const channel = supabase
      .channel("app-settings-live")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "app_customization_sync",
          filter: "id=eq.main",
        },
        applyRemote
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [storageReady, applySettings]);

  // Debounced auto-save for non-draft changes (sliders, icons, logo, profile, etc.)
  useEffect(() => {
    if (!storageReady || !cloudReady.current || !isSupabaseConfigured) return;

    if (ignoreNextAutoSaveRef.current) {
      ignoreNextAutoSaveRef.current = false;
      return;
    }

    const settings = getSettingsSnapshot();
    const snapshot = JSON.stringify(settings);
    if (snapshot === lastCloudSnapshot.current) return;

    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = window.setTimeout(() => {
      saveTimerRef.current = null;
      flushCloudSave(settings);
    }, 450);

    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
    };
  }, [storageReady, getSettingsSnapshot, flushCloudSave]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {}
  }, [overrides, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(SCALE_KEY, String(globalScale));
    } catch {}
  }, [globalScale, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    } catch {}
  }, [profile, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(ASKPIN_KEY, String(askPin));
    } catch {}
  }, [askPin, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      if (logo) window.localStorage.setItem(LOGO_KEY, logo);
      else window.localStorage.removeItem(LOGO_KEY);
    } catch {}
  }, [logo, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(APP_NAME_KEY, appName.trim() || "Pay");
    } catch {}
  }, [appName, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(SPLASH_KEY, String(splashEnabled));
      document.documentElement.dataset.splashOff = splashEnabled ? "false" : "true";
    } catch {}
  }, [splashEnabled, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(layout));
    } catch {}
  }, [layout, storageReady]);

  const beginLayoutDraft = useCallback(() => setDraftLayout({}), []);

  const setLayout = useCallback((patch) => {
    markLocalMutation();
    if (draftLayoutRef.current !== null) {
      setDraftLayout((prev) => ({ ...(prev || {}), ...patch }));
    } else {
      setLayoutState((prev) => {
        const next = { ...prev, ...patch };
        layoutRef.current = next;
        return next;
      });
    }
  }, [markLocalMutation]);

  const saveLayout = useCallback((patch) => {
    markLocalMutation();
    const nextLayout = mergeLayout({
      ...layoutRef.current,
      ...(draftLayoutRef.current || {}),
      ...(patch || {}),
    });

    layoutRef.current = nextLayout;
    setLayoutState(nextLayout);
    setDraftLayout({});

    // Immediate local persistence
    try {
      window.localStorage.setItem(LAYOUT_KEY, JSON.stringify(nextLayout));
    } catch {}

    // Immediate cloud sync (no debounce delay on explicit Save)
    const nextSettings = {
      ...latestSettingsRef.current,
      layout: nextLayout,
    };
    latestSettingsRef.current = nextSettings;
    flushCloudSave(nextSettings);
  }, [markLocalMutation, flushCloudSave]);

  const discardLayoutDraft = useCallback(() => setDraftLayout({}), []);
  const endLayoutDraft = useCallback(() => setDraftLayout(null), []);
  const hasPendingLayout = draftLayout !== null && Object.keys(draftLayout).length > 0;

  const resetLayoutSection = useCallback((keys) => {
    markLocalMutation();
    const patch = {};
    keys.forEach((key) => {
      patch[key] = JSON.parse(JSON.stringify(DEFAULT_LAYOUT[key]));
    });

    if (draftLayoutRef.current !== null) {
      setDraftLayout((prev) => ({ ...(prev || {}), ...patch }));
    } else {
      setLayoutState((prev) => {
        const next = { ...prev, ...patch };
        layoutRef.current = next;
        return next;
      });
    }
  }, [markLocalMutation]);

  const setOverride = useCallback((id, patch) => {
    markLocalMutation();
    setOverrides((prev) => ({ ...prev, [id]: { ...(prev[id] || {}), ...patch } }));
  }, [markLocalMutation]);

  const replaceOverride = useCallback((id, value) => {
    markLocalMutation();
    setOverrides((prev) => {
      const next = { ...prev };
      if (value) next[id] = value;
      else delete next[id];
      return next;
    });
  }, [markLocalMutation]);

  const resetIcon = useCallback((id) => {
    markLocalMutation();
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, [markLocalMutation]);

  const setGlobalScale = useCallback((val) => {
    markLocalMutation();
    setGlobalScaleState(val);
  }, [markLocalMutation]);

  const setLogo = useCallback((val) => {
    markLocalMutation();
    setLogoState(val);
  }, [markLocalMutation]);

  const setAskPin = useCallback((val) => {
    markLocalMutation();
    setAskPinState(val);
  }, [markLocalMutation]);

  const setProfile = useCallback((patch) => {
    markLocalMutation();
    setProfileState((prev) => ({ ...prev, ...patch }));
  }, [markLocalMutation]);

  const openEditor = useCallback((id, label) => setEditing({ id, label }), []);
  const closeEditor = useCallback(() => setEditing(null), []);

  const resetIcons = useCallback(() => {
    markLocalMutation();
    setOverrides({});
    setGlobalScaleState(1);
  }, [markLocalMutation]);

  const resetAll = useCallback(() => {
    markLocalMutation();
    setOverrides({});
    setGlobalScaleState(1);
    setProfileState(DEFAULT_PROFILE);
    setAskPinState(false);
    setLogoState("");
    setAppNameState("Pay");
    setSplashEnabledState(false);
    layoutRef.current = DEFAULT_LAYOUT;
    setLayoutState(DEFAULT_LAYOUT);
    setDraftLayout(null);
  }, [markLocalMutation]);

  const exportCustomization = useCallback(() => {
    const payload = {
      version: 5,
      overrides,
      globalScale,
      profile,
      askPin,
      layout,
      logo,
      appName,
      splashEnabled,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });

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
      markLocalMutation();
      if (parsed.overrides && typeof parsed.overrides === "object") setOverrides(parsed.overrides);
      if (Number(parsed.globalScale) >= 0.5) setGlobalScaleState(Number(parsed.globalScale));
      if (parsed.profile) setProfileState({ ...DEFAULT_PROFILE, ...parsed.profile });
      if (typeof parsed.askPin === "boolean") setAskPinState(parsed.askPin);
      if (typeof parsed.logo === "string") setLogoState(parsed.logo);
      if (typeof parsed.appName === "string") {
        setAppNameState(parsed.appName.trim().slice(0, 30) || "Pay");
      }
      if (typeof parsed.splashEnabled === "boolean") setSplashEnabledState(parsed.splashEnabled);
      if (parsed.layout) {
        const merged = mergeLayout(parsed.layout);
        layoutRef.current = merged;
        setLayoutState(merged);
      }
      setDraftLayout(null);
      return true;
    }

    return false;
  }, [markLocalMutation]);

  const setSplashEnabled = useCallback((value) => {
    markLocalMutation();
    const enabled = Boolean(value);
    setSplashEnabledState(enabled);

    try {
      window.localStorage.setItem(SPLASH_KEY, String(enabled));
      document.documentElement.dataset.splashOff = enabled ? "false" : "true";
      if (enabled) window.location.reload();
    } catch {
      // State still updates for this session.
    }
  }, [markLocalMutation]);

  const setAppName = useCallback((value) => {
    markLocalMutation();
    setAppNameState(String(value || "").slice(0, 30));
  }, [markLocalMutation]);

  const value = useMemo(
    () => ({
      overrides,
      globalScale,
      profile,
      askPin,

      // Expose both names for compatibility with existing components.
      layout: displayLayout,
      displayLayout,

      logo,
      appName,
      splashEnabled,
      setSplashEnabled,
      setAppName,
      editMode,
      editing,
      setLogo,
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
      setAskPin,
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
      setLogo,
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
      setAskPin,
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
