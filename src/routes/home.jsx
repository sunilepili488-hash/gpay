import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { History, Landmark } from "lucide-react";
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

const GUIDE_CONFIG = {
  transactions: {
    chipId: "chip-transactions-btn",
    line1: "Tap to check your",
    line2: "transaction history",
    iconId: "chip.transactions",
    icon: History,
    iconBg: "bg-[#E6F4EA]",
    iconColor: "#137333",
    title: "Transactions",
    subtitle: "See all",
    to: "/transactions",
  },
  balance: {
    chipId: "chip-balance-btn",
    line1: "Tap to check your bank",
    line2: "balance",
    iconId: "chip.balance",
    icon: Landmark,
    iconBg: "bg-[#E8F0FE]",
    iconColor: "#0B57D0",
    title: "Bank balance",
    subtitle: "Check",
    to: "/balance/pin",
  },
};

function HomePage() {
  const navigate = useNavigate();
  const customize = useCustomize();
  const layout = customize?.layout || DEFAULT_LAYOUT;
  const bottomSpace = layout?.bottomSpace ?? DEFAULT_LAYOUT.bottomSpace;

  const [pillVisible, setPillVisible] = useState(true);
  const [guideTarget, setGuideTarget] = useState(null);
  const [guideRect, setGuideRect] = useState(null);
  const guideTimerRef = useRef(0);

  useEffect(() => {
    pullMoneyConfigFromCloud();
  }, []);

  useEffect(() => {
    return () => {
      if (guideTimerRef.current) window.clearTimeout(guideTimerRef.current);
    };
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

  const measureGuideChip = useCallback((targetKey) => {
    const cfg = GUIDE_CONFIG[targetKey];
    if (!cfg) return null;
    const el = document.getElementById(cfg.chipId);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const rect = { top: r.top, left: r.left, width: r.width, height: r.height };
    setGuideRect(rect);
    return rect;
  }, []);

  const openGuide = useCallback(
    (targetKey) => {
      const cfg = GUIDE_CONFIG[targetKey];
      if (!cfg) return;

      if (guideTimerRef.current) window.clearTimeout(guideTimerRef.current);

      // 1. Scroll the chip row so the target pill is clearly visible
      const row = document.getElementById("chip-row-scroll");
      const chip = document.getElementById(cfg.chipId);
      if (row && chip) {
        if (targetKey === "balance") {
          row.scrollTo({ left: 0, behavior: "smooth" });
        } else {
          const targetLeft = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
          row.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
        }
      }

      // 2. Smoothly scroll homepage to the top
      const startY = window.scrollY || document.documentElement.scrollTop || 0;
      window.scrollTo({ top: 0, behavior: "smooth" });

      // 3. Show dark overlay & blue tooltip card
      const delay = startY > 20 ? 420 : 120;
      guideTimerRef.current = window.setTimeout(() => {
        measureGuideChip(targetKey);
        setGuideTarget(targetKey);
      }, delay);
    },
    [measureGuideChip]
  );

  // Keep spotlight aligned on resize/scroll and allow Escape to close
  useEffect(() => {
    if (!guideTarget) return;
    let raf = 0;
    const sync = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measureGuideChip(guideTarget);
      });
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") setGuideTarget(null);
    };

    const row = document.getElementById("chip-row-scroll");
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    window.addEventListener("keydown", onKeyDown);
    if (row) row.addEventListener("scroll", sync, { passive: true });
    const settleTimer = window.setTimeout(sync, 280);

    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      window.removeEventListener("keydown", onKeyDown);
      if (row) row.removeEventListener("scroll", sync);
      window.clearTimeout(settleTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [guideTarget, measureGuideChip]);

  const activeGuide = guideTarget ? GUIDE_CONFIG[guideTarget] : null;
  const viewportW = typeof window !== "undefined" ? window.innerWidth : 390;
  const viewportH = typeof window !== "undefined" ? window.innerHeight : 844;
  const pillCenterX = guideRect ? guideRect.left + guideRect.width / 2 : 0;
  const tooltipWidth = Math.min(264, viewportW - 40);
  const tooltipLeft = Math.max(
    16,
    Math.min(viewportW - tooltipWidth - 16, Math.round((viewportW - tooltipWidth) / 2))
  );
  const arrowLeft = guideRect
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
      <ManageMoney
        onSeeTransactions={() => openGuide("transactions")}
        onCheckBalance={() => openGuide("balance")}
      />
      <ScanPill visible={pillVisible} />
      <BottomNav />

      {/* Dark Backdrop + Blue Tooltip Guide */}
      {activeGuide && guideRect ? (
        <div
          className="anim-fade fixed inset-0 z-[200] bg-black/55"
          onClick={() => setGuideTarget(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeGuide.line1} ${activeGuide.line2}`}
        >
          {/* Blue Tooltip Card above the highlighted pill */}
          <div
            className="fixed z-[201] rounded-[14px] bg-[#1565D8] px-5 py-4 text-left text-white shadow-[0_10px_28px_rgba(0,0,0,0.32)]"
            style={{
              width: tooltipWidth,
              left: tooltipLeft,
              bottom: Math.max(16, viewportH - guideRect.top + 10),
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-[17px] font-medium leading-[1.35] tracking-[-0.01em] text-white">
              {activeGuide.line1}
              <br />
              {activeGuide.line2}
            </p>
            {/* Downward Blue Arrow */}
            <span
              aria-hidden="true"
              className="absolute -bottom-[7px] h-4 w-4 -translate-x-1/2 rotate-45 rounded-[2px] bg-[#1565D8]"
              style={{ left: arrowLeft }}
            />
          </div>

          {/* Highlighted White Pill */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const targetRoute = activeGuide.to;
              setGuideTarget(null);
              navigate({ to: targetRoute });
            }}
            className="press fixed z-[202] flex items-center gap-2 rounded-full bg-white pl-2 pr-4 shadow-[0_6px_24px_rgba(0,0,0,0.3)]"
            style={{
              top: guideRect.top,
              left: guideRect.left,
              width: guideRect.width,
              height: guideRect.height,
            }}
          >
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full ${activeGuide.iconBg}`}
            >
              <AppIcon
                id={activeGuide.iconId}
                icon={activeGuide.icon}
                size={18}
                color={activeGuide.iconColor}
                label={`${activeGuide.title} chip`}
              />
            </span>
            <span className="text-left leading-tight">
              <span className="block whitespace-nowrap text-[11px] text-[#5F6368]">
                {activeGuide.title}
              </span>
              <span className="block whitespace-nowrap text-[13px] font-medium text-[#1F1F1F]">
                {activeGuide.subtitle}
              </span>
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
