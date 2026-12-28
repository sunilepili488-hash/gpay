const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || "").replace(/\/+$/, "");
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export function isCloudSyncConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

function getHeaders(extra = {}) {
  return {
    apikey: SUPABASE_ANON_KEY,
    Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    "Content-Type": "application/json",
    ...extra,
  };
}

export async function fetchCloudConfig(configKey) {
  if (!isCloudSyncConfigured()) return null;

  const endpoint = `${SUPABASE_URL}/rest/v1/app_config?key=eq.${encodeURIComponent(
    configKey
  )}&select=value,updated_at`;

  const res = await fetch(endpoint, {
    method: "GET",
    headers: getHeaders(),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Cloud load failed (${res.status})${detail ? `: ${detail}` : ""}`);
  }

  const rows = await res.json();
  if (!Array.isArray(rows) || rows.length === 0) return null;
  return rows[0];
}

export async function upsertCloudConfig(configKey, value) {
  if (!isCloudSyncConfigured()) {
    throw new Error("Supabase env vars missing");
  }

  const endpoint = `${SUPABASE_URL}/rest/v1/app_config?on_conflict=key`;
  const updatedAt = new Date().toISOString();

  const res = await fetch(endpoint, {
    method: "POST",
    headers: getHeaders({
      Prefer: "resolution=merge-duplicates,return=representation",
    }),
    body: JSON.stringify({
      key: configKey,
      value,
      updated_at: updatedAt,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Cloud save failed (${res.status})${detail ? `: ${detail}` : ""}`);
  }

  const rows = await res.json().catch(() => []);
  return Array.isArray(rows) && rows[0] ? rows[0] : { key: configKey, value, updated_at: updatedAt };
}