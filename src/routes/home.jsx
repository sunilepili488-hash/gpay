import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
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
import { useCustomize } from "@/lib/demo/customize";

export const Route = createFileRoute("/home")({
  head: () => ({ meta: [{ title: "Pay – Home" }] }),
  component: HomePage,
});

function HomePage() {
  const { layout } = useCustomize();
  const [pillVisible, setPillVisible] = useState(true);

  // The pill stays visible while scrolling. It hides only when the page has
  // actually reached the bottom (the last row is fully on screen), and comes
  // back as soon as the user scrolls up more than 16px.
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
    if (document.fonts?.ready) document.fonts.ready.then(schedule).catch(() => {});

    const timeout = setTimeout(measure, 120);

    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("touchend", schedule);
      window.removeEventListener("scrollend", schedule);
      window.removeEventListener("load", schedule);
      observer.disconnect();
      clearTimeout(timeout);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [layout]);

  return (
    <div
      className="anim-fade min-h-[100dvh] bg-white"
      style={{ paddingBottom: 72 + layout.bottomSpace }}
    >
      <HomeBanner />
      <QuickActions />
      <ChipRow />
      <SendMoney />
      <BillsSection />
      <CreditCardsSection />
      <TravelSection />
      <OffersSection />
      <ManageMoney />
      <ScanPill visible={pillVisible} />
      <BottomNav />
    </div>
  );
}
