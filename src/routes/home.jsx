import { useCallback, useEffect, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { History } from "lucide-react";
import HomeBanner from "@/components/home/HomeBanner";
import QuickActions from "@/components/home/QuickActions";
import ChipRow from "@/components/home/ChipRow";
import SendMoney from "@/components/home/SendMoney";
import BillsSection from "@/components/home/BillsSection";
import CreditCardsSection from "@/components/home/CreditCardsSection";
import TravelSection from "@/components/home/TravelSection";
import OffersSection from "@/components/home/OffersSection";
import ManageMoney from "@/components/home/ManageMoney";
import BottomNav from "@/components/demo/BottomNav";
import ScanPill from "@/components/demo/ScanPill";
import AppIcon from "@/components/demo/AppIcon";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";
import { pullMoneyConfigFromCloud } from "@/lib/demo/moneyConfig";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [{ title: "Pay – Home" }] }),
  component: HomePage,
});

function HomePage() {
  const navigate = useNavigate();
  const customize = useCustomize();
  const layout = customize?.layout || DEFAULT_LAYOUT;
  const bottomSpace = layout?.bottomSpace ?? DEFAULT_LAYOUT.bottomSpace;

  const [pillVisible, setPillVisible] = useState(true);
  const [showTxGuide, setShowTxGuide] = useState(false);
  const [txRect, setTxRect] = useState(null);

  useEffect(() => {
    pullMoneyConfigFromCloud();
  }, []);

  useEffect(() => {
    let frame = 0;
    let hidden = false;
    setPillVisible(true);

    const measure = () => {
      frame = 0;
      const node = document.scrollingElement || document.documentElement;
      if (!node) return;

      const top = node.scrollTop || window.scrollY || 0;
      const viewport = window.innerHeight;
      const distanceToEnd = node.scrollHeight - (top + viewport);

      if (distanceToEnd <= 8) {
        if (!hidden) {
          hidden = true;
          setPillVisible(false);
        }
        return;
      }

      if (hidden && distanceToEnd > 24) {
        hidden = false;
        setPillVisible(true);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("touchend", schedule, { passive: true });
    window.addEventListener("scrollend", schedule);
    window.addEventListener("load", schedule);

    const observer = new ResizeObserver(schedule);
    observer.observe(document.body);

    if (document.fonts?.ready) {
      document.fonts.ready.then(schedule).catch(() => {});
    }

    const timeout = setTimeout(measure, 120);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("touchend", schedule, { passive: true });
      window.removeEventListener("scrollend", schedule);
      window.removeEventListener("load", schedule);
      observer.disconnect();
      clearTimeout(timeout);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [layout]);

  const measureTxChip = useCallback(() => {
    const el = document.getElementById("chip-transactions-btn");
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const rect = { top: r.top, left: r.left, width: r.width, height: r.height };
    setTxRect(rect);
    return rect;
  }, []);

  const handleSeeTransactionHistory = useCallback(() => {
    // 1. Center the Transactions chip horizontally in ChipRow
    const row = document.getElementById("chip-row-scroll");
    const chip = document.getElementById("chip-transactions-btn");
    if (row && chip) {
      const targetLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
    }

    // 2. Smoothly scroll homepage to the top
    const startY = window.scrollY || document.documentElement.scrollTop || 0;
    window.scrollTo({ top: 0, behavior: "smooth" });

    // 3. Show the dark spotlight & blue tooltip once at top
    const delay = startY > 20 ? 420 : 120;
    setTimeout(() => {
      measureTxChip();
      setShowTxGuide(true);
    }, delay);
  }, [measureTxChip]);

  // Keep spotlight aligned on resize/scroll and allow Escape to close
  useEffect(() => {
    if (!showTxGuide) return;
    let raf = 0;
    const sync = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measureTxChip();
      });
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setShowTxGuide(false);
    };

    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", onKeyDown);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [showTxGuide, measureTxChip]);

  const pillCenterX = txRect ? txRect.left + txRect.width / 2 : 0;
  const tooltipWidth = 256;
  const tooltipLeft = txRect
    ? Math.max(16, Math.min(window.innerWidth - tooltipWidth - 16, pillCenterX - tooltipWidth / 2))
    : 16;
  const arrowLeft = txRect
    ? Math.max(24, Math.min(tooltipWidth - 24, pillCenterX - tooltipLeft))
    : tooltipWidth / 2;

  return (
    <div
      className="anim-fade min-h-[100dvh] bg-white"
      style={{ paddingBottom: 72 + bottomSpace }}
    >
      <HomeBanner />
      <QuickActions />
      <ChipRow />
      <SendMoney />
      <BillsSection />
      <CreditCardsSection />
      <TravelSection />
      <OffersSection />
      <ManageMoney onSeeTransactions={handleSeeTransactionHistory} />
      <ScanPill visible={pillVisible} />
      <BottomNav />

      {/* Dark Backdrop + Blue Tooltip Guide for "Transactions • See all" */}
      {showTxGuide && txRect ? (
        <div
          className="anim-fade fixed inset-0 z-[200] bg-black/55"
          onClick={() => setShowTxGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Tap to check your transaction history"
        >
          {/* Blue Tooltip Card above the pill */}
          <div
            className="fixed z-[201] rounded-[14px] bg-[#1565D8] px-5 py-4 text-left text-white shadow-[0_10px_28px_rgba(0,0,0,0.32)]"
            style={{
              width: tooltipWidth,
              left: tooltipLeft,
              top: Math.max(16, txRect.top - 96),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[17px] font-medium leading-[1.35] tracking-[-0.01em] text-white">
              Tap to check your
              <br />
              transaction history
            </p>
            {/* Downward Blue Arrow */}
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] h-4 w-4 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#1565D8]"
              style={{ left: arrowLeft }}
            />
          </div>

          {/* Highlighted White "Transactions • See all" Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTxGuide(false);
              navigate({ to: "/transactions" });
            }}
            className="press fixed z-[202] flex items-center gap-2 rounded-full bg-white pl-2 pr-4 shadow-[0_6px_24px_rgba(0,0,0,0.3)]"
            style={{
              top: txRect.top,
              left: txRect.left,
              width: txRect.width,
              height: txRect.height,
            }}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#E6F4EA]">
              <AppIcon
                id="chip.transactions"
                icon={History}
                size={18}
                color="#137333"
                label="Transactions chip"
              />
            </span>
            <span className="text-left leading-tight">
              <span className="block whitespace-nowrap text-[11px] text-[#5F6368]">
                Transactions
              </span>
              <span className="block whitespace-nowrap text-[13px] font-medium text-[#1F1F1F]">
                See all
              </span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
