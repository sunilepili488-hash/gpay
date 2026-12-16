import { useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Upload } from "lucide-react";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { DEMO_TODAY } from "@/lib/demo/data";
import { buildQuickList, parseBulkLines, slugify } from "@/lib/demo/bulkParse";

const COLORS = ["#3F51B5", "#3E8E41", "#F4511E", "#6D4C41", "#00897B", "#8E24AA", "#C2185B", "#1565C0"];
const MODES = [
  { id: "quick", label: "Quick generator" },
  { id: "paste", label: "Paste list" },
  { id: "csv", label: "Import CSV" },
];

const todayISO = `${DEMO_TODAY.y}-${String(DEMO_TODAY.m).padStart(2, "0")}-${String(DEMO_TODAY.d).padStart(2, "0")}`;

const inputClass =
  "mt-1 h-10 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 text-[14px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]";

export default function BulkAddTransactions({ onAdded }) {
  const navigate = useNavigate();
  const { contacts, addContact, addTransactions } = useDemo();
  const { layout } = useCustomize();
  const createdIds = useRef({});
  const csvRef = useRef(null);

  const [mode, setMode] = useState("quick");
  const [added, setAdded] = useState(0);
  const [preview, setPreview] = useState(null);
  const [pasteText, setPasteText] = useState("");

  const [count, setCount] = useState("50");
  const [names, setNames] = useState("Aryan\nIRFAN\nSantosha\nVEERESH SAHU\nJan Bahadur");
  const [amountMode, setAmountMode] = useState("random");
  const [fixed, setFixed] = useState("250");
  const [min, setMin] = useState("40");
  const [max, setMax] = useState("900");
  const [direction, setDirection] = useState("mixed");
  const [type, setType] = useState("person");
  const [from, setFrom] = useState(todayISO);
  const [to, setTo] = useState(todayISO);
  const [timeFrom, setTimeFrom] = useState("9");
  const [timeTo, setTimeTo] = useState("21");

  const idFor = (name) => {
    const key = name.trim().toLowerCase();
    const existing = contacts.find((contact) => contact.name.trim().toLowerCase() === key);
    if (existing) return existing.id;
    if (createdIds.current[key]) return createdIds.current[key];
    const id = `c-${slugify(name)}-${Math.random().toString(36).slice(2, 7)}`;
    createdIds.current[key] = id;
    addContact({
      id,
      name: name.trim(),
      phone: "+91 90000 00000",
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      fullBankingName: name.trim(),
    });
    return id;
  };

  const commit = (rows) => {
    const valid = rows.filter((row) => !row.errors.length);
    if (!valid.length) return 0;
    const records = valid.map((row) => ({
      contactId: idFor(row.name),
      amount: row.amount,
      direction: row.direction,
      type: row.type || "person",
      title: row.direction === "in" ? "Received" : "Paid",
      dateISO: row.dateISO,
    }));
    const created = addTransactions(records, { applyToBalance: Boolean(layout.applyToBalance) });
    setAdded(created.length);
    if (onAdded) onAdded(created.length);
    return created.length;
  };

  const generate = () => {
    setPreview(null);
    const rows = buildQuickList({
      count,
      names,
      amountMode,
      fixed,
      min,
      max,
      direction,
      type,
      from,
      to,
      timeFrom,
      timeTo,
    });
    commit(rows);
  };

  const showPreview = (text) => {
    setAdded(0);
    setPreview(parseBulkLines(text));
  };

  const onCsv = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const text = await file.text();
    setPasteText(text);
    setMode("paste");
    showPreview(text);
  };

  const previewValid = preview ? preview.filter((row) => !row.errors.length).length : 0;

  return (
    <div className="mt-4 rounded-[18px] border border-[#E0E3E7] p-4">
      <p className="text-[16px] text-[#1F1F1F]">Add multiple</p>

      <div className="no-scrollbar mt-2 flex gap-2 overflow-x-auto">
        {MODES.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setMode(item.id);
              setPreview(null);
              setAdded(0);
            }}
            className={`press shrink-0 rounded-full border px-3 py-1.5 text-[13px] ${
              mode === item.id
                ? "border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]"
                : "border-[#C4C7C5] text-[#1F1F1F]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mode === "quick" ? (
        <div className="mt-3">
          <div className="flex gap-2">
            <label className="w-24">
              <span className="text-[12px] text-[#5F6368]">Count</span>
              <input
                value={count}
                onChange={(event) => setCount(event.target.value)}
                inputMode="numeric"
                className={inputClass}
              />
            </label>
            <label className="flex-1">
              <span className="text-[12px] text-[#5F6368]">Type</span>
              <select value={type} onChange={(event) => setType(event.target.value)} className={inputClass}>
                <option value="person">Person</option>
                <option value="shop">Shop</option>
                <option value="bill">Bill payment</option>
                <option value="recharge">Recharge</option>
              </select>
            </label>
          </div>

          <label className="mt-2 block">
            <span className="text-[12px] text-[#5F6368]">Names (one per line, cycled)</span>
            <textarea
              value={names}
              onChange={(event) => setNames(event.target.value)}
              rows={3}
              className="mt-1 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 py-2 text-[14px] outline-none focus:border-[#0B57D0]"
            />
          </label>

          <div className="mt-2 flex gap-2">
            <label className="flex-1">
              <span className="text-[12px] text-[#5F6368]">Amount</span>
              <select
                value={amountMode}
                onChange={(event) => setAmountMode(event.target.value)}
                className={inputClass}
              >
                <option value="fixed">Fixed amount</option>
                <option value="random">Random between</option>
              </select>
            </label>
            {amountMode === "fixed" ? (
              <label className="w-24">
                <span className="text-[12px] text-[#5F6368]">₹</span>
                <input value={fixed} onChange={(event) => setFixed(event.target.value)} inputMode="decimal" className={inputClass} />
              </label>
            ) : (
              <>
                <label className="w-20">
                  <span className="text-[12px] text-[#5F6368]">Min ₹</span>
                  <input value={min} onChange={(event) => setMin(event.target.value)} inputMode="decimal" className={inputClass} />
                </label>
                <label className="w-20">
                  <span className="text-[12px] text-[#5F6368]">Max ₹</span>
                  <input value={max} onChange={(event) => setMax(event.target.value)} inputMode="decimal" className={inputClass} />
                </label>
              </>
            )}
          </div>

          <div className="mt-2 flex gap-2">
            <label className="flex-1">
              <span className="text-[12px] text-[#5F6368]">Direction</span>
              <select
                value={direction}
                onChange={(event) => setDirection(event.target.value)}
                className={inputClass}
              >
                <option value="out">Paid</option>
                <option value="in">Received</option>
                <option value="mixed">Mixed</option>
              </select>
            </label>
            <label className="w-20">
              <span className="text-[12px] text-[#5F6368]">From h</span>
              <input value={timeFrom} onChange={(event) => setTimeFrom(event.target.value)} inputMode="numeric" className={inputClass} />
            </label>
            <label className="w-20">
              <span className="text-[12px] text-[#5F6368]">To h</span>
              <input value={timeTo} onChange={(event) => setTimeTo(event.target.value)} inputMode="numeric" className={inputClass} />
            </label>
          </div>

          <div className="mt-2 flex gap-2">
            <label className="flex-1">
              <span className="text-[12px] text-[#5F6368]">From date</span>
              <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className={inputClass} />
            </label>
            <label className="flex-1">
              <span className="text-[12px] text-[#5F6368]">To date</span>
              <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className={inputClass} />
            </label>
          </div>

          <button
            type="button"
            onClick={generate}
            className="press mt-3 h-11 w-full rounded-[14px] bg-[#0B57D0] text-[15px] font-medium text-white"
          >
            Generate
          </button>
        </div>
      ) : null}

      {mode === "paste" ? (
        <div className="mt-3">
          <p className="text-[12px] leading-snug text-[#5F6368]">
            One per line: Name, Amount, DD/MM/YYYY, Paid or Received, optional type
          </p>
          <textarea
            value={pasteText}
            onChange={(event) => {
              setPasteText(event.target.value);
              setPreview(null);
              setAdded(0);
            }}
            rows={5}
            placeholder={"Aryan, 250, 12/12/2026, Paid\nIRFAN, 900, 11/12/2026, Received"}
            className="mt-1 w-full rounded-[12px] border border-[#C4C7C5] bg-white px-3 py-2 font-mono text-[12px] outline-none focus:border-[#0B57D0]"
          />
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => showPreview(pasteText)}
              className="press h-10 flex-1 rounded-full border border-[#C4C7C5] text-[14px] text-[#1F1F1F]"
            >
              Preview
            </button>
            <button
              type="button"
              disabled={!previewValid}
              onClick={() => {
                commit(preview || []);
                setPreview(null);
              }}
              className="press h-10 flex-1 rounded-full bg-[#0B57D0] text-[14px] font-medium text-white disabled:opacity-40"
            >
              Add all
            </button>
          </div>
        </div>
      ) : null}

      {mode === "csv" ? (
        <div className="mt-3">
          <p className="text-[12px] leading-snug text-[#5F6368]">
            Same columns as the pasted list: Name, Amount, DD/MM/YYYY, Paid or Received.
          </p>
          <button
            type="button"
            onClick={() => csvRef.current?.click()}
            className="press mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-[14px] border border-[#C4C7C5] text-[14px] text-[#1F1F1F]"
          >
            <Upload size={16} className="text-[#0B57D0]" /> Choose CSV file
          </button>
          <input ref={csvRef} type="file" accept=".csv,text/csv" onChange={onCsv} className="hidden" />
        </div>
      ) : null}

      {preview ? (
        <div className="mt-3">
          <p className="text-[13px] text-[#5F6368]">
            {previewValid} ready · {preview.length - previewValid} with errors
          </p>
          <div className="mt-1 max-h-[180px] overflow-y-auto rounded-[12px] border border-[#E0E3E7]">
            {preview.map((row) => (
              <div
                key={row.line}
                className="flex items-start gap-2 border-b border-[#F1F3F4] px-2 py-1.5 text-[12px] last:border-b-0"
              >
                <span className="w-5 shrink-0 text-[#9AA0A6]">{row.line}</span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[#1F1F1F]">
                    {row.name || "—"} · ₹{row.amount || 0} · {row.direction === "in" ? "Received" : "Paid"}
                  </span>
                  {row.errors.length ? (
                    <span className="block text-[#C5221F]">{row.errors.join(",")}</span>
                  ) : (
                    <span className="block text-[#5F6368]">{row.dateISO.slice(0, 10)}</span>
                  )}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {added ? (
        <div className="mt-3 flex items-center justify-between rounded-[12px] bg-[#E6F4EA] px-3 py-2">
          <span className="text-[13px] font-medium text-[#137333]">{added} transactions added</span>
          <button
            type="button"
            onClick={() => navigate({ to: "/transactions" })}
            className="press text-[13px] font-medium text-[#0B57D0]"
          >
            View history
          </button>
        </div>
      ) : null}
    </div>
  );
}
