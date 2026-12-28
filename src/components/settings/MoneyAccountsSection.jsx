import { useState } from "react";
import { ChevronDown, ChevronUp, ImageUp, Landmark, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import {
  formatIndianBalance,
  sanitizeBalanceInput,
  useMoneyConfig,
} from "@/lib/demo/moneyConfig";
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

export default function MoneyAccountsSection() {
  const { config, updateConfig } = useMoneyConfig();
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_ACCOUNT);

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
          logoUrl: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`,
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
        dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(raw)}`;
      } else {
        dataUrl = await fileToPngDataUrl(file, 260);
      }
      updateConfig((prev) => ({ ...prev, pinUpiLogoUrl: dataUrl }));
      toast.success("PIN screen UPI logo saved");
    } catch {
      demoToast("Could not upload UPI logo");
    }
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
              Add/remove bank accounts ({config.accounts.length}), balances, UPI logo &amp; CIBIL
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
