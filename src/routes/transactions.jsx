import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { ArrowLeft, Calendar, MoreVertical, Utensils } from "lucide-react";
import InsightCard from "@/components/tx/InsightCard";
import TransactionGroups from "@/components/tx/TransactionGroups";
import { DEFAULT_FILTERS, FilterChips, FilterSheet } from "@/components/tx/TransactionFilters";
import { useDemo, findContact } from "@/lib/demo/store";
import { monthKey } from "@/lib/demo/format";
import { DEMO_TODAY } from "@/lib/demo/data";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/transactions")({
  head: () => ({ meta: [{ title: "Pay – Transactions" }] }),
  component: TransactionsPage,
});

function currentAndLastMonthKeys() {
  const thisMonth = `${DEMO_TODAY.y}-${String(DEMO_TODAY.m).padStart(2, "0")}`;
  const lastM = DEMO_TODAY.m === 1 ? 12 : DEMO_TODAY.m - 1;
  const lastY = DEMO_TODAY.m === 1 ? DEMO_TODAY.y - 1 : DEMO_TODAY.y;
  return { thisMonth, lastMonth: `${lastY}-${String(lastM).padStart(2, "0")}` };
}

export default function TransactionsPage() {
  const router = useRouter();
  const { transactions, contacts } = useDemo();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sheet, setSheet] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const scrollRef = useRef(null);

  // The list has its own scroll container, so the search row and the filter
  // chips stay pinned above it and never hide.
  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return undefined;
    let frame = 0;
    const measure = () => {
      frame = 0;
      setScrolled(node.scrollTop > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    node.addEventListener("scroll", onScroll, { passive: true });
    measure();
    return () => {
      node.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const { thisMonth, lastMonth } = currentAndLastMonthKeys();
    const min = filters.min === "" ? null : Number(filters.min);
    const max = filters.max === "" ? null : Number(filters.max);

    return transactions.filter((t) => {
      const contact = findContact(contacts, t.contactId);
      if (q && !contact.name.toLowerCase().includes(q) && !String(t.amount).includes(q)) return false;

      if (filters.status !== "all") {
        const wanted = filters.status === "paid" ? "out" : "in";
        if (t.direction !== wanted) return false;
      }

      if (filters.type !== "all") {
        if (filters.type === "paid" && t.direction !== "out") return false;
        if (filters.type === "received" && t.direction !== "in") return false;
        if (["bill", "recharge", "shopping"].includes(filters.type) && t.type !== filters.type) return false;
      }

      if (filters.date !== "all") {
        const key = monthKey(t.dateISO);
        if (filters.date === "this" && key !== thisMonth) return false;
        if (filters.date === "last" && key !== lastMonth) return false;
        if (filters.date === "custom" && filters.month && key !== filters.month) return false;
      }

      const amount = Number(t.amount) || 0;
      if (min !== null && amount < min) return false;
      if (max !== null && amount > max) return false;

      return true;
    });
  }, [transactions, contacts, query, filters]);

  const sorted = useMemo(
    () => [...transactions].sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO))),
    [transactions]
  );

  return (
    <div className="anim-slide flex h-[100dvh] flex-col bg-white">
      <div
        className={`z-30 shrink-0 transition-[background-color,box-shadow] duration-200 ${
          scrolled ? "bg-[#F1F4FB] shadow-[0_1px_3px_rgba(0,0,0,0.10)]" : "bg-white shadow-none"
        }`}
      >
        <div className="px-3 pt-2">
          <div className="flex h-[52px] items-center gap-1 rounded-full border border-[#C4C7C5] bg-white pl-1 pr-1">
            <button
              type="button"
              aria-label="Back"
              onClick={() => {
                if (typeof window !== "undefined" && window.history.length > 1) router.history.back();
                else router.navigate({ to: "/home" });
              }}
              className="press grid h-10 w-10 shrink-0 place-items-center rounded-full"
            >
              <ArrowLeft size={22} className="text-[#1F1F1F]" />
            </button>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search transactions"
              aria-label="Search transactions"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-[#1F1F1F] outline-none placeholder:text-[#5F6368]"
            />
            <button
              type="button"
              aria-label="More options"
              onClick={() => demoToast()}
              className="press ml-auto grid h-10 w-10 shrink-0 place-items-center rounded-full"
            >
              <MoreVertical size={22} className="text-[#1F1F1F]" />
            </button>
          </div>
        </div>

        <div className="pb-3">
          <FilterChips filters={filters} onOpen={setSheet} />
        </div>
      </div>

      <div ref={scrollRef} className="no-scrollbar flex-1 overflow-y-auto">
        <div className="mt-4">
          <InsightCard transactions={sorted} />
        </div>

        <div className="no-scrollbar mt-4 flex gap-2 overflow-x-auto px-4">
          <button
            type="button"
            onClick={() => demoToast()}
            className="press flex shrink-0 items-center gap-2 rounded-[14px] border border-[#C4C7C5] bg-white px-4 py-2 text-[15px] text-[#1F1F1F]"
          >
            <Calendar size={18} className="text-[#0B57D0]" /> Weekly summary
          </button>
          <button
            type="button"
            onClick={() => demoToast()}
            className="press flex shrink-0 items-center gap-2 rounded-[14px] border border-[#C4C7C5] bg-white px-4 py-2 text-[15px] text-[#1F1F1F]"
          >
            <Utensils size={18} className="text-[#0B57D0]" /> Dining: This month
          </button>
        </div>

        <div className="mt-4">
          <TransactionGroups transactions={filtered} contacts={contacts} />
        </div>

        <div className="h-6" />
      </div>

      <FilterSheet
        sheet={sheet}
        filters={filters}
        onChange={setFilters}
        onClose={() => setSheet(null)}
      />
    </div>
  );
}
