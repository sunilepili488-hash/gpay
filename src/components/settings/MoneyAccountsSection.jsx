import { useState } from "react";
import { ChevronDown, ChevronUp, ImageUp, Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  DEFAULT_BALANCE_STYLE,
  formatIndianBalance,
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

const WEIGHT_OPTIONS = [
  { value: 400, label: "Normal" },
  { value: 500, label: "Medium" },
  { value: 600, label: "Semi Bold" },
];

export default function MoneyAccountsSection() {
  const { config, updateConfig } = useMoneyConfig();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_ACCOUNT);

  const bStyle = { ...DEFAULT_BALANCE_STYLE, ...(config.balanceStyle || {}) };
  const [footerSvgInput, setFooterSvgInput] = useState(() => bStyle.footerLogoSvg || "");

  const updateBalanceStyle = (patch) => {
    updateConfig((prev) => ({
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
      updateConfig((prev) => ({ ...prev, pinUpiLogoUrl: dataUrl }));
      toast.success("PIN screen UPI logo saved");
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
      toast.success("Balance page UPI logo saved");
    } catch (error) {
      demoToast(error.message || "Could not upload UPI logo");
    }
  };

  const applyBalanceFooterSvg = () => {
    try {
      const dataUrl = svgCodeToDataUrl(footerSvgInput);
      updateBalanceStyle({ footerLogoUrl: dataUrl, footerLogoSvg: footerSvgInput.trim() });
      toast.success("Balance page UPI SVG applied");
    } catch (error) {
      demoToast(error.message || "Invalid SVG code");
    }
  };

  const clearBalanceFooterLogo = () => {
    updateBalanceStyle({ footerLogoUrl: "", footerLogoSvg: "" });
    setFooterSvgInput("");
    toast.success("Custom UPI logo removed");
  };

  const saveAccount = () => {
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

    updateConfig((prev) => ({
      ...prev,
      accounts: editingId
        ? prev.accounts.map((a) => (a.id === editingId ? clean : a))
        : [...prev.accounts, clean],
    }));

    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_ACCOUNT);
    toast.success(editingId ? "Bank account updated" : "Bank account added");
  };

  const deleteAccount = (id) => {
    updateConfig((prev) => ({
      ...prev,
      accounts: prev.accounts.filter((a) => a.id !== id),
    }));
    toast.success("Bank account removed");
  };

  const updateCibil = (patch) => {
    updateConfig((prev) => ({
      ...prev,
      cibil: { ...prev.cibil, ...patch },
    }));
  };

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
            <p className="text-[15px] font-medium text-[#1F1F1F]">Money page: Banks &amp; CIBIL</p>
            <p className="text-[12px] text-[#5F6368]">
              Banks ({config.accounts.length}), balances, balance page style &amp; CIBIL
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

            {config.accounts.length === 0 ? (
              <p className="mt-2 text-[12px] text-[#5F6368]">No bank accounts added yet.</p>
            ) : (
              <div className="mt-2 space-y-2">
                {config.accounts.map((acc) => (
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
                    onClick={saveAccount}
                    className="press h-9 flex-[2] rounded-[10px] bg-[#0B57D0] text-[13px] font-medium text-white"
                  >
                    Save bank
                  </button>
                </div>
              </div>
            ) : null}
          </div>

          {/* Bank Balance Page Style & Sliders */}
          <div className="space-y-3 border-t border-[#E5E7EB] pt-3">
            <p className="text-[13px] font-medium text-[#1F1F1F]">Bank Balance Page Style</p>

            {/* Balance Text Weight */}
            <div>
              <span className="text-[11px] text-[#5F6368]">Balance Text Weight</span>
              <div className="mt-1 flex gap-2">
                {WEIGHT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => updateBalanceStyle({ balanceWeight: opt.value })}
                    className={`press h-8 flex-1 rounded-[10px] border text-[12px] ${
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
                    max={80}
                    step={2}
                    unit="px"
                    onChange={(v) => updateBalanceStyle({ footerLogoSize: v })}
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
              {config.pinUpiLogoUrl ? (
                <img
                  src={config.pinUpiLogoUrl}
                  alt="UPI Logo"
                  className="h-8 w-16 rounded border border-[#E0E3E7] object-contain p-0.5"
                />
              ) : null}
            </div>

            <div className="mt-2 flex items-center gap-2">
              <label className="press flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[12px] font-medium text-[#0B57D0]">
                <ImageUp size={14} />
                {config.pinUpiLogoUrl ? "Change UPI Logo" : "Upload UPI Logo"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg"
                  onChange={uploadPinUpiLogo}
                  className="hidden"
                />
              </label>
              {config.pinUpiLogoUrl ? (
                <button
                  type="button"
                  onClick={() => updateConfig((prev) => ({ ...prev, pinUpiLogoUrl: "" }))}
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
                checked={Boolean(config.cibil?.enabled)}
                onCheckedChange={(checked) => updateCibil({ enabled: checked })}
                aria-label="Show CIBIL score"
              />
            </div>

            {config.cibil?.enabled ? (
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                <label className="col-span-2 block">
                  <span className="text-[11px] text-[#5F6368]">Title</span>
                  <input
                    type="text"
                    value={config.cibil.title || ""}
                    onChange={(e) => updateCibil({ title: e.target.value })}
                    placeholder="CIBIL score"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">Subtitle</span>
                  <input
                    type="text"
                    value={config.cibil.subtitle || ""}
                    onChange={(e) => updateCibil({ subtitle: e.target.value })}
                    placeholder="No score yet"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
                <label className="block">
                  <span className="text-[11px] text-[#5F6368]">Right text</span>
                  <input
                    type="text"
                    value={config.cibil.rightText || ""}
                    onChange={(e) => updateCibil({ rightText: e.target.value })}
                    placeholder="Learn why"
                    className="mt-0.5 h-9 w-full rounded-[10px] border border-[#C4C7C5] px-2.5 text-[13px] outline-none focus:border-[#0B57D0]"
                  />
                </label>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

function StyleSlider({ label, value, min, max, step, unit, onChange }) {
  return (
    <div>
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-[#5F6368]">{label}</span>
        <span className="font-medium text-[#0B57D0]">
          {value}
          {unit}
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
