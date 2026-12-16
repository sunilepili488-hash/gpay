import { useEffect, useRef, useState } from "react";

// Looping vertical text animation for the home search bar.
// The current phrase slides up and fades out while the next one rises from below.
export default function RotatingPlaceholder({ phrases, interval = 2.5, paused = false }) {
  const list = phrases && phrases.length ? phrases : [""];
  const [index, setIndex] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const lastIndex = useRef(0);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener?.("change", sync);
    return () => query.removeEventListener?.("change", sync);
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    setIndex(0);
    setPrevious(null);
    lastIndex.current = 0;
  }, [list.length]);

  useEffect(() => {
    if (paused || tabHidden || reduceMotion || list.length < 2) return undefined;
    const ms = Math.max(1.5, Number(interval) || 2.5) * 1000;
    const timer = setInterval(() => setIndex((current) => (current + 1) % list.length), ms);
    return () => clearInterval(timer);
  }, [paused, tabHidden, reduceMotion, interval, list.length]);

  useEffect(() => {
    if (lastIndex.current !== index) {
      setPrevious(lastIndex.current);
      lastIndex.current = index;
    }
  }, [index]);

  if (reduceMotion) {
    return (
      <span className="min-w-0 flex-1 truncate text-left text-[15px] text-[#5F6368]">{list[0]}</span>
    );
  }

  return (
    <span className="relative h-[20px] min-w-0 flex-1 overflow-hidden">
      {list.map((phrase, i) => {
        const current = i === index;
        const leaving = i === previous && !current;
        return (
          <span
            key={`${phrase}-${i}`}
            aria-hidden="true"
            className="absolute inset-0 flex items-center whitespace-nowrap text-left text-[15px] text-[#5F6368] transition-[transform,opacity] duration-300 ease-out"
            style={{
              transform: `translateY(${current ? "0%" : leaving ? "-100%" : "100%"})`,
              opacity: current ? 1 : 0,
            }}
          >
            {phrase}
          </span>
        );
      })}
    </span>
  );
}
