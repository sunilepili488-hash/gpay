import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Cloud,
  CloudOff,
  ImageUp,
  Landmark,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_BALANCE_STYLE,
  formatIndianBalance,
  normalizeMoneyConfig,
  sanitizeBalanceInput,
  useMoneyConfig,
} from "@/lib/demo/moneyConfig";
import { svgCodeToDataUrl } from "@/components/receipt/EditableReceiptSvg";
import { fileToPngDataUrl } from "@/lib/demo/image";
import { demoToast } from "@/lib/demo/toast";

const EMPTY_ACCOUNT = {
  bankName: "",
  last4: "",
  accountType: "Savings account",
  balance: "23780.50",
  logoUrl: "",
  color: "#1B85C7",
};

const BALANCE_WEIGHT_OPTIONS = [
  { value: 300, label: "Light" },
  { value: 400, label: "Normal" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semi Bold" },
];

const BANK_WEIGHT_OPTIONS = [
  { value: 300, label: "Light" },
  { value: 400, label: "Normal" },
  { value: 500, label: "Med" },
  { value: 600, label: "Semi" },
  { value: 700, label: "Bold" },
];

const DARKNESS_LABELS = {
  1: "Very Light",
  2: "Light",
  3: "Normal",
  4: "Dark",
  5: "Extra Dark",
};

export default function MoneyAccountsSection() {
  const {
    config,
    saveConfig,
    syncStatus,
    lastSyncedAt,
    syncError,
    isCloudReady,
    refreshFromCloud,
  } = useMoneyConfig();

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_ACCOUNT);

  const [draft, setDraft] = useState(() => normalizeMoneyConfig(config));
  const [isDirty, setIsDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [footerSvgInput, setFooterSvgInput] = useState(
    () => config?.balanceStyle?.footerLogoSvg || ""
  );

  useEffect(() => {
    if (!isDirty) {
      const next = normalizeMoneyConfig(config);
      setDraft(next);
      setFooterSvgInput(next.balanceStyle?.footerLogoSvg || "");
    }
  }, [config, isDirty]);

  const bStyle = { ...DEFAULT_BALANCE_STYLE, ...(draft.balanceStyle || {}) };

  const patchDraft = (updater) => {
    setDraft((prev) => {
      const base = normalizeMoneyConfig(prev);
      return typeof updater === "function" ? updater(base) : { ...base, ...updater };
    });
    setIsDirty(true);
  };

  const updateBalanceStyle = (patch) => {
    patchDraft((prev) => ({
      ...prev,
      balanceStyle: {
        ...DEFAULT_BALANCE_STYLE,
        ...(prev.balanceStyle || {}),
        ...patch,
      },
    }));
  };

  const startAdd = () => {
    setEditingId(null);
    setForm(EMPTY_ACCOUNT);
    setShowForm(true);
  };

  const startEdit = (acc) => {
    setEditingId(acc.id);
    setForm({
      bankName: acc.bankName || "",
      last4: acc.last4 || "",
      accountType: acc.accountType || "Savings account",
      balance: acc.balance !== undefined ? String(acc.balance) : "23780.50",
      logoUrl: acc.logoUrl || "",
      color: acc.color || "#1B85C7",
    });
    setShowForm(true);
  };

  const uploadLogo = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const raw = await file.text();
        setForm((p) => ({
          ...p,
          logoUrl: svgCodeToDataUrl(raw),
        }));
      } else {
        const dataUrl = await fileToPngDataUrl(file, 160);
        setForm((p) => ({ ...p, logoUrl: dataUrl }));
      }
    } catch {
      demoToast("Could not upload bank logo");
    }
  };

  const uploadPinUpiLogo = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      let dataUrl = "";
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const raw = await file.text();
        dataUrl = svgCodeToDataUrl(raw);
      } else {
        dataUrl = await fileToPngDataUrl(file, 260);
      }
      patchDraft((prev) => ({ ...prev, pinUpiLogoUrl: dataUrl }));
      toast.success("UPI logo staged — click Save to update all devices");
    } catch {
      demoToast("Could not upload UPI logo");
    }
  };

  const uploadBalanceFooterLogo = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      if (file.type === "image/svg+xml" || file.name.toLowerCase().endsWith(".svg")) {
        const raw = await file.text();
        const dataUrl = svgCodeToDataUrl(raw);
        updateBalanceStyle({ footerLogoUrl: dataUrl, footerLogoSvg: raw });
        setFooterSvgInput(raw);
      } else {
        const dataUrl = await fileToPngDataUrl(file, 260);
        updateBalanceStyle({ footerLogoUrl: dataUrl, footerLogoSvg: "" });
        setFooterSvgInput("");
      }
      toast.success("Logo staged — click Save to update all devices");
    } catch (error) {
      demoToast(error.message || "Could not upload UPI logo");
    }
  };

  const applyBalanceFooterSvg = () => {
    try {
      const dataUrl = svgCodeToDataUrl(footerSvgInput);
      updateBalanceStyle({ footerLogoUrl: dataUrl, footerLogoSvg: footerSvgInput.trim() });
      toast.success("SVG applied — click Save to update all devices");
    } catch (error) {
      demoToast(error.message || "Invalid SVG code");
    }
  };

  const clearBalanceFooterLogo = () => {
    updateBalanceStyle({ footerLogoUrl: "", footerLogoSvg: "" });
    setFooterSvgInput("");
  };

  const applyBankToDraft = () => {
    const bankName = form.bankName.trim();
    if (!bankName) {
      demoToast("Enter bank name");
      return;
    }
    const clean = {
      id: editingId || `acc-${Date.now().toString(36)}`,
      bankName,
      last4: form.last4.trim().slice(0, 4),
      accountType: form.accountType.trim() || "Savings account",
      balance: sanitizeBalanceInput(form.balance) || "0",
      logoUrl: form.logoUrl || "",
      color: form.color || "#1B85C7",
    };

    patchDraft((prev) => ({
      ...prev,
      accounts: editingId
        ? prev.accounts.map((a) => (a.id === editingId ? clean : a))
        : [...prev.accounts, clean],
    }));

    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_ACCOUNT);
  };

  const deleteAccount = (id) => {
    patchDraft((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }));
  };

  const updateCibil = (patch) => {
    patchDraft((prev) => ({
      ...prev,
      cibil: { ...prev.cibil, ...patch },
    }));
  };

  const handleSaveAll = async () => {
    if (showForm) {
      demoToast("Pehle 'Apply bank' par click karke bank form close karein");
      return;
    }

    setSaving(true);
    try {
      const result = await saveConfig(draft);
      if (result.ok) {
        setIsDirty(false);
        if (result.synced) {
          toast.success("Saved! Sabhi devices par update ho gaya");
        } else {
          toast.success("Saved on this device (Supabase connect karne par sab devices par dikhega)");
        }
      } else {
        demoToast(result.error || "Cloud sync failed");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    const clean = normalizeMoneyConfig(config);
    setDraft(clean);
    setFooterSvgInput(clean.balanceStyle?.footerLogoSvg || "");
    setShowForm(false);
    setEditingId(null);
    setIsDirty(false);
  };

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "";

  return (
    <section className="mt-6 px-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-[16px] border border-[#E0E3E7] bg-[#FAFBFD] px-4 py-3 text-left"
      >
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-[#E8F0FE] text-[#0B57D0]">
            <Landmark size={20} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <p className="text-[15px] font-medium text-[#1F1F1F]">
                Money page: Banks &amp; CIBIL
              </p>
              {isDirty ? (
                <span className="rounded-full bg-[#FEF7E0] px-2 py-0.5 text-[10px] font-medium text-[#B06000]">
                  Unsaved
                </span>
              ) : null}
            </div>
            <p className="text-[12px] text-[#5F6368]">
              Banks ({draft.accounts.length}), balances, style &amp; CIBIL
            </p>
          </div>
        </div>
        {open ? (
          <ChevronUp size={18} className="text-[#5F6368]" />
        ) : (
          <ChevronDown size={18} className="text-[#5F6368]" />
        )}
      </button>

      {open ? (
        <div className="mt-3 space-y-4 rounded-[16px] border border-[#E0E3E7] bg-white p-4">
          {/* Cloud Sync Status Bar */}
          <div className="flex items-center justify-between gap-2 rounded-[12px] border border-[#E0E3E7] bg-[#FAFBFD] px-3 py-2">
            <div className="flex min-w-0 items-center gap-2">
              {isCloudReady ? (
                <Cloud
                  size={15}
                  className={
                    syncStatus === "error" ? "shrink-0 text-[#C5221F]" : "shrink-0 text-[#137333]"
                  }
                />
              ) : (
                <CloudOff size={15} className="shrink-0 text-[#B06000]" />
              )}
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-[#1F1F1F]">
                  {!isCloudReady
                    ? "Local Only (Add Supabase env vars)"
                    : syncStatus === "saving"
                      ? "Syncing to all devices…"
                      : syncStatus === "error"
                        ? "Sync error"
                        : "Live Sync ON (All Devices)"}
                </p>
                {formattedSyncTime && isCloudReady ? (
                  <p className="text-[10px] text-[#5F6368]">Last synced: {formattedSyncTime}</p>
                ) : null}
              </div>
            </div>

            {isCloudReady ? (
              <button
                type="button"
                onClick={() => refreshFromCloud()}
                aria-label="Refresh from cloud"
                className="press grid h-7 w-7 shrink-0 place-items-center rounded-full border border-[#DADCE0] bg-white text-[#0B57D0]"
              >
                <RefreshCw size={13} />
              </button>
            ) : null}
          </div>

          {syncError && syncStatus === "error" ? (
            <p className="rounded-[10px] bg-[#FCE8E6] px-3 py-2 text-[11px] text-[#C5221F]">
              {syncError}
            </p>
          ) : null}

          {/* Bank Accounts List */}
          <div>
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium text-[#1F1F1F]">Bank accounts</p>
              <button
                type="button"
                onClick={startAdd}
                className="press flex items-center gap-1 rounded-full bg-[#E8F0FE] px-3 py-1.5 text-[12px] font-medium text-[#0B57D0]"
              >
                <Plus size={14} /> Add bank
              </button>
            </div>

            {draft.accounts.length === 0 ? (
              <p className="mt-2 text-[12px] text-[#5F6368]">No bank accounts added yet.</p>
            ) : (
              <div className="mt-2 space-y-2">
                {draft.accounts.map((acc) => (
                  <div
                    key={acc.id}
                    className="flex items-center justify-between gap-2 rounded-[12px] border border-[#E0E3E7] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[14px] font-medium text-[#1F1F1F]">
                        {acc.bankName} {acc.last4 ? `••••${acc.last4}` : ""}
                      </p>
                      <p className="text-[11px] text-[#5F6368]">
                        {acc.accountType} · {formatIndianBalance(acc.balance)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(acc)}
                        aria-label="Edit bank"
                        className="press grid h-8 w-8 place-items-center rounded-full border border-[#DADCE0] text-[#0B57D0]"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAccount(acc.id)}
                        aria-label="Remove bank"
                        className="press grid h-8 w-8 place-items-center rounded-full border border-[#DADCE0] text-[#C5221F]"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add / Edit Bank Form */}
            {showForm ? (
              <div className="mt-3 space-y-2.5 rounded-[12px] border border-[#C4C7C5] bg-[#FAFBFD] p-3">
                <p className="text-[13px] font-medium text-[#1F1F1F]">
                  {editingId ? "Edit bank account" : "Add bank account"}
                </p>

                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">Bank name</span>
                  <input
                    type="text"
                    value={form.bankName}
                    onChange={(e) => setForm((p) => ({ ...p, bankName: e.target.value }))}
                    placeholder="Union Bank Of India"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="block">
                    <span className="text-[11px] text-[#5F6368]">Last 4 digits</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={form.last4}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          last4: e.target.value.replace(/[^\d]/g, "").slice(0, 4),
                        }))
                      }
                      placeholder="1819"
                      className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                    />
                  </label>
                  <label className="block">
                    <span className="text-[11px] text-[#5F6368]">Account type</span>
                    <input
                      type="text"
                      value={form.accountType}
                      onChange={(e) => setForm((p) => ({ ...p, accountType: e.target.value }))}
                      placeholder="Savings account"
                      className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">
                    Bank Balance ₹ (max 7 digits, e.g. 23780.50)
                  </span>
                  <input
                    type="text"
                    inputMode="decimal"
                    value={form.balance}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        balance: sanitizeBalanceInput(e.target.value),
                      }))
                    }
                    placeholder="23780.50"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] bg-white px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>

                <div className="flex items-center gap-2">
                  <label className="press flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[12px] font-medium text-[#0B57D0]">
                    <ImageUp size={14} />
                    {form.logoUrl ? "Change Bank Logo" : "Upload Bank Logo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                      onChange={uploadLogo}
                      className="hidden"
                    />
                  </label>
                  {form.logoUrl ? (
                    <button
                      type="button"
                      onClick={() => setForm((p) => ({ ...p, logoUrl: "" }))}
                      className="press h-9 rounded-[10px] border border-[#C4C7C5] px-2.5 text-[12px] text-[#B3261E]"
                    >
                      Remove
                    </button>
                  ) : (
                    <input
                      type="color"
                      value={form.color}
                      onChange={(e) => setForm((p) => ({ ...p, color: e.target.value }))}
                      aria-label="Fallback icon color"
                      className="h-9 w-11 rounded-[10px] border border-[#C4C7C5] bg-white"
                    />
                  )}
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setEditingId(null);
                    }}
                    className="press h-9 flex-1 rounded-[10px] border border-[#C4C7C5] text-[13px] text-[#1F1F1F]"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={applyBankToDraft}
                    className="press h-9 flex-[2] rounded-[10px] bg-[#E8F0FE] text-[13px] font-medium text-[#0B57D0]"
                  >
                    Apply bank
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bank Balance Page Style & Sliders */}
          <div className="space-y-3 border-t border-[#E5E7EB] pt-3">
            <p className="text-[13px] font-medium text-[#1F1F1F]">Bank Balance Page Style</p>

            {/* Balance Amount Size */}
            <StyleSlider
              label="Balance Amount Size"
              value={bStyle.balanceSize}
              min={20}
              max={52}
              step={1}
              unit="px"
              onChange={(v) => updateBalanceStyle({ balanceSize: v })}
            />

            {/* Balance Thickness (Weight) */}
            <div>
              <span className="text-[11px] text-[#5F6368]">Balance Text Thickness (Patla / Bold)</span>
              <div className="mt-1 flex gap-1.5">
                {BALANCE_WEIGHT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateBalanceStyle({ balanceWeight: opt.value })}
                    className={`press h-8 flex-1 rounded-[10px] border px-1 text-[11px] ${
                      Number(bStyle.balanceWeight) === opt.value
                        ? "border-[#0B57D0] bg-[#E8F0FE] font-medium text-[#0B57D0]"
                        : "border-[#C4C7C5] text-[#1F1F1F]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Balance Darkness Slider */}
            <StyleSlider
              label="Balance Text Darkness (Light / Dark)"
              value={bStyle.balanceDarkness}
              min={1}
              max={5}
              step={1}
              unit=""
              displayValue={DARKNESS_LABELS[bStyle.balanceDarkness] || "Normal"}
              onChange={(v) => updateBalanceStyle({ balanceDarkness: v })}
            />

            {/* Card Bank Name Size & Weight */}
            <div className="space-y-2.5 rounded-[12px] border border-[#E0E3E7] bg-[#FAFBFD] p-3">
              <p className="text-[12px] font-medium text-[#1F1F1F]">
                Card Bank Name Text (e.g. State Bank of India)
              </p>

              <StyleSlider
                label="Bank Name Size"
                value={bStyle.bankNameSize}
                min={12}
                max={24}
                step={0.5}
                unit="px"
                onChange={(v) => updateBalanceStyle({ bankNameSize: v })}
              />

              <div>
                <span className="text-[11px] text-[#5F6368]">Bank Name Weight (Patla / Bold)</span>
                <div className="mt-1 flex gap-1">
                  {BANK_WEIGHT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => updateBalanceStyle({ bankNameWeight: opt.value })}
                      className={`press h-8 flex-1 rounded-[10px] border px-1 text-[11px] ${
                        Number(bStyle.bankNameWeight) === opt.value
                          ? "border-[#0B57D0] bg-[#E8F0FE] font-medium text-[#0B57D0]"
                          : "border-[#C4C7C5] bg-white text-[#1F1F1F]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <StyleSlider
              label="Grey Card Left & Right Gap"
              value={bStyle.cardSideGap}
              min={0}
              max={40}
              step={1}
              unit="px"
              onChange={(v) => updateBalanceStyle({ cardSideGap: v })}
            />

            <StyleSlider
              label="Grey Card Vertical Length"
              value={bStyle.cardExtraHeight}
              min={-20}
              max={160}
              step={4}
              unit="px"
              onChange={(v) => updateBalanceStyle({ cardExtraHeight: v })}
            />

            <StyleSlider
              label="Gap Before Transaction History"
              value={bStyle.historyGap}
              min={8}
              max={72}
              step={2}
              unit="px"
              onChange={(v) => updateBalanceStyle({ historyGap: v })}
            />

            {/* Bottom UPI Logo Controls */}
            <div className="space-y-2 rounded-[12px] border border-[#E0E3E7] bg-[#FAFBFD] p-3">
              <div className="flex items-center justify-between">
                <p className="text-[12px] font-medium text-[#1F1F1F]">
                  Bottom UPI Logo (After Transactions)
                </p>
                <Switch
                  checked={Boolean(bStyle.showFooterLogo)}
                  onCheckedChange={(checked) => updateBalanceStyle({ showFooterLogo: checked })}
                  aria-label="Show bottom UPI logo"
                />
              </div>

              {bStyle.showFooterLogo ? (
                <>
                  <StyleSlider
                    label="Bottom UPI Logo Size"
                    value={bStyle.footerLogoSize}
                    min={16}
                    max={160}
                    step={2}
                    unit="px"
                    onChange={(v) => updateBalanceStyle({ footerLogoSize: v })}
                  />

                  <StyleSlider
                    label="Bottom UPI Logo Up / Down (Minus = Upar)"
                    value={bStyle.footerLogoOffsetY}
                    min={-60}
                    max={120}
                    step={2}
                    unit="px"
                    onChange={(v) => updateBalanceStyle({ footerLogoOffsetY: v })}
                  />

                  <div className="flex items-center gap-2 pt-1">
                    <label className="press flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[11px] font-medium text-[#0B57D0]">
                      <ImageUp size={14} />
                      {bStyle.footerLogoUrl ? "Change UPI Image / SVG" : "Upload UPI Image / SVG"}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                        onChange={uploadBalanceFooterLogo}
                        className="hidden"
                      />
                    </label>
                    {bStyle.footerLogoUrl ? (
                      <button
                        type="button"
                        onClick={clearBalanceFooterLogo}
                        className="press h-9 rounded-[10px] border border-[#C4C7C5] px-2.5 text-[11px] text-[#B3261E]"
                      >
                        Remove
                      </button>
                    ) : null}
                  </div>

                  <div>
                    <span className="text-[11px] text-[#5F6368]">Or Paste UPI SVG Code:</span>
                    <textarea
                      rows={3}
                      value={footerSvgInput}
                      onChange={(e) => setFooterSvgInput(e.target.value)}
                      placeholder="<svg viewBox='0 0 100 40'>...</svg>"
                      className="mt-1 w-full rounded-[10px] border border-[#C4C7C5] bg-white p-2 font-mono text-[11px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
                    />
                    <button
                      type="button"
                      onClick={applyBalanceFooterSvg}
                      disabled={!footerSvgInput.trim()}
                      className="press mt-1.5 h-8 w-full rounded-[8px] bg-[#E8F0FE] text-[12px] font-medium text-[#0B57D0] disabled:opacity-40"
                    >
                      Apply SVG Code
                    </button>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {/* PIN Screen UPI Logo Upload */}
          <div className="border-t border-[#E5E7EB] pt-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[13px] font-medium text-[#1F1F1F]">PIN Screen UPI Logo</p>
                <p className="text-[11px] text-[#5F6368]">
                  Upload custom UPI logo image/SVG for the Check Balance PIN screen.
                </p>
              </div>
              {draft.pinUpiLogoUrl ? (
                <img
                  src={draft.pinUpiLogoUrl}
                  alt="UPI Logo"
                  className="h-8 w-16 rounded border border-[#E0E3E7] object-contain p-0.5"
                />
              ) : null}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <label className="press flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[12px] font-medium text-[#0B57D0]">
                <ImageUp size={14} />
                {draft.pinUpiLogoUrl ? "Change UPI Logo" : "Upload UPI Logo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                  onChange={uploadPinUpiLogo}
                  className="hidden"
                />
              </label>
              {draft.pinUpiLogoUrl ? (
                <button
                  type="button"
                  onClick={() => patchDraft((prev) => ({ ...prev, pinUpiLogoUrl: "" }))}
                  className="press h-9 rounded-[10px] border border-[#C4C7C5] px-2.5 text-[12px] text-[#B3261E]"
                >
                  Remove
                </button>
              ) : null}
            </div>
          </div>

          {/* CIBIL Score Settings */}
          <div className="border-t border-[#E5E7EB] pt-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-medium text-[#1F1F1F]">Show CIBIL score</p>
              <Switch
                checked={Boolean(draft.cibil?.enabled)}
                onCheckedChange={(checked) => updateCibil({ enabled: checked })}
                aria-label="Show CIBIL score"
              />
            </div>

            {draft.cibil?.enabled ? (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <label className="col-span-2 block">
                  <span className="text-[11px] text-[#5F6368]">Title</span>
                  <input
                    type="text"
                    value={draft.cibil.title || ""}
                    onChange={(e) => updateCibil({ title: e.target.value })}
                    placeholder="CIBIL score"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">Subtitle</span>
                  <input
                    type="text"
                    value={draft.cibil.subtitle || ""}
                    onChange={(e) => updateCibil({ subtitle: e.target.value })}
                    placeholder="No score yet"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">Right text</span>
                  <input
                    type="text"
                    value={draft.cibil.rightText || ""}
                    onChange={(e) => updateCibil({ rightText: e.target.value })}
                    placeholder="Learn why"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
              </div>
            ) : null}
          </div>

          {/* Save & Sync Action Bar */}
          <div className="flex gap-2 border-t border-[#E5E7EB] pt-3">
            {isDirty ? (
              <button
                type="button"
                onClick={handleDiscard}
                disabled={saving}
                className="press h-11 flex-1 rounded-[12px] border border-[#C4C7C5] bg-white text-[13px] font-medium text-[#1F1F1F] disabled:opacity-50"
              >
                Discard
              </button>
            ) : null}
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={saving}
              className="press flex h-11 flex-[2] items-center justify-center gap-2 rounded-[12px] bg-[#0B57D0] px-4 text-[14px] font-medium text-white disabled:opacity-60"
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save size={16} />
                  {isCloudReady ? "Save & Sync to All Devices" : "Save Changes"}
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function StyleSlider({ label, value, min, max, step, unit, displayValue, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#5F6368]">{label}</span>
        <span className="font-medium text-[#0B57D0]">
          {displayValue ?? `${value}${unit}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1 h-1.5 w-full touch-none cursor-pointer appearance-none rounded-full bg-[#DADCE0] accent-[#0B57D0]"
      />
    </div>
  );
}
