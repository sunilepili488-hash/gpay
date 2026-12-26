import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import BackButton from "@/components/demo/BackButton";
import { useCustomize } from "@/lib/demo/customize";
import { svgToDataUrl } from "@/lib/demo/svg";

export const Route = createFileRoute("/settings_/homecustom")({
  head: () => ({ meta: [{ title: "Pay – Home screen customizer" }] }),
  component: HomeCustomPage,
});

const GROUPS = [
  { key: "bills", title: "Bills, recharge & credit cards", items: [
    ["bills.gas", "Gas Agency ()"], ["bills.gasCylinder", "Gas Cylinder ()"], ["bills.electricity", "Electricity ()"], ["bills.southernPower", "Southern Power ()"],
    ["bills.recharge", "Mobile recharge"], ["bills.dth", "DTH / Cable TV"], ["bills.electricityQuick", "Electricity"], ["bills.water", "Water"],
    ["cards.flex", "Flex credit card"], ["cards.loan", "Personal loan"], ["cards.score", "Credit score"],
  ] },
  { key: "quickActions", title: "Home quick actions", items: [["home.scanQr", "Scan any QR code"], ["home.payAnyone", "Pay anyone"], ["home.bankTransfer", "Bank transfer"], ["home.mobileRecharge", "Mobile recharge"]] },
  { key: "moneyActions", title: "Manage your money", items: [["money.transactions", "See transaction history"], ["money.balance", "Check bank balance"]] },
];

function HomeCustomPage() {
  const { layout, saveLayout } = useCustomize();
  const [draft, setDraft] = useState(() => JSON.parse(JSON.stringify(layout.homeText || { bills: {}, quickActions: {}, moneyActions: {} })));
  const [group, setGroup] = useState("bills");
  const [itemId, setItemId] = useState("bills.electricity");
  const [saved, setSaved] = useState(false);
  const activeGroup = GROUPS.find((g) => g.key === group) || GROUPS[0];
  const activeItem = activeGroup.items.find((item) => item[0] === itemId) || activeGroup.items[0];
  const current = draft[group]?.[activeItem[0]] || {};
  useEffect(() => { setSaved(false); }, [draft]);
  const update = (patch) => setDraft((prev) => ({ ...prev, [group]: { ...(prev[group] || {}), [activeItem[0]]: { ...(prev[group]?.[activeItem[0]] || {}), ...patch } } }));
  const resetItem = () => setDraft((prev) => { const next = { ...prev, [group]: { ...(prev[group] || {}) } }; delete next[group][activeItem[0]]; return next; });
  const save = () => { saveLayout({ homeText: draft }); setSaved(true); };
  const previewSvg = svgToDataUrl(current.svg || "");
  return <div className="anim-slide min-h-[100dvh] bg-white pb-20">
    <div className="flex items-center gap-2 px-2 pt-2"><BackButton fallback="/settings" /><h1 className="text-[23px] leading-tight text-[#1F1F1F]">Home screen customizer</h1></div>
    <p className="mt-1 px-4 text-[14px] text-[#5F6368]">Edit labels, font size, boldness and SVG icons. Preview changes here, then save once.</p>
    <div className="mt-4 flex gap-2 overflow-x-auto px-4">{GROUPS.map((g) => <button key={g.key} onClick={() => {setGroup(g.key);setItemId(g.items[0][0]);}} className={`whitespace-nowrap rounded-full border px-3 py-2 text-[13px] ${group===g.key?"border-[#0B57D0] bg-[#E8F0FE] text-[#0B57D0]":"border-[#DADCE0]"}`}>{g.title}</button>)}</div>
    <div className="mt-4 px-4"><label className="mb-1 block text-[13px] font-medium text-[#5F6368]">Choose item</label><select value={activeItem[0]} onChange={(e)=>setItemId(e.target.value)} className="h-11 w-full rounded-xl border border-[#DADCE0] bg-white px-3 text-[15px]">{activeGroup.items.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></div>
    <div className="mx-4 mt-4 rounded-2xl border border-[#E0E3E7] p-4">
      <label className="mb-1 block text-[13px] font-medium text-[#5F6368]">Custom text</label><input value={current.label ?? ""} placeholder={activeItem[1]} onChange={(e)=>update({label:e.target.value})} className="h-11 w-full rounded-xl border border-[#DADCE0] px-3 text-[15px]" />
      <div className="mt-4 flex items-center justify-between"><label className="text-[13px] font-medium text-[#5F6368]">Text size</label><b className="text-[14px]">{current.size || (group==="moneyActions"?18:group==="quickActions"?15:13)} px</b></div>
      <input type="range" min="11" max="24" value={current.size || (group==="moneyActions"?18:group==="quickActions"?15:13)} onChange={(e)=>update({size:Number(e.target.value)})} className="mt-2 w-full" />
      <label className="mt-4 block text-[13px] font-medium text-[#5F6368]">Text weight</label><select value={current.weight || 400} onChange={(e)=>update({weight:Number(e.target.value)})} className="mt-1 h-11 w-full rounded-xl border border-[#DADCE0] bg-white px-3"><option value="400">Normal</option><option value="500">Medium</option><option value="600">Semi-bold</option><option value="700">Bold</option></select>
      {group !== "bills" && <><label className="mt-4 block text-[13px] font-medium text-[#5F6368]">Custom SVG code (replaces original icon)</label><textarea value={current.svg || ""} onChange={(e)=>update({svg:e.target.value})} placeholder={'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">...</svg>'} rows={7} className="mt-1 w-full rounded-xl border border-[#DADCE0] p-3 font-mono text-[12px]" />{current.svg && !previewSvg && <p className="mt-2 text-[12px] text-[#B3261E]">SVG invalid hai. Complete SVG element paste karo.</p>}</>}
      <div className="mt-4 rounded-xl bg-[#F7F8FA] p-4"><p className="text-[11px] font-medium uppercase tracking-wide text-[#5F6368]">Preview</p><div className="mt-3 flex items-center gap-3">{previewSvg ? <img src={previewSvg} alt="SVG preview" className="h-10 w-10 object-contain"/> : <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#D3E3FD] text-[#0B57D0]">Aa</div>}<span style={{fontSize:current.size || (group==="moneyActions"?18:group==="quickActions"?15:13),fontWeight:current.weight||400}}>{current.label || activeItem[1]}</span></div></div>
      <button onClick={resetItem} className="mt-4 rounded-lg border border-[#DADCE0] px-3 py-2 text-[13px]">Reset this item</button>
    </div>
    <div className="fixed bottom-0 left-0 right-0 z-20 border-t border-[#E5E7EB] bg-white p-3"><button onClick={save} className="h-12 w-full rounded-xl bg-[#0B57D0] text-[15px] font-semibold text-white">Save Changes</button>{saved && <p className="mt-1 text-center text-[12px] font-medium text-[#137333]">Saved. Changes are syncing to your connected devices.</p>}</div>
  </div>;
}
