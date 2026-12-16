import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Search } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";
import RotatingPlaceholder from "./RotatingPlaceholder";
import CashbackArt from "./CashbackArt";

export default function HomeBanner() {
  const navigate = useNavigate();
  const { profile, layout } = useCustomize();
  const header = layout.bannerHeader;
  const height = layout.bannerHeight;
  const artScale = (layout.bannerArtSize ?? 100) / 100;
  const banners = (layout.banners || []).filter((banner) => banner.enabled !== false);
  const [index, setIndex] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);

  useEffect(() => {
    if (banners.length < 2) return undefined;
    const timer = setInterval(() => setIndex((current) => (current + 1) % banners.length), 4000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const banner = banners.length ? banners[index % banners.length] : null;
  const hasText = Boolean(banner && (banner.heading || banner.subtitle || banner.cta));

  return (
    <section
      className="relative overflow-hidden rounded-none bg-[linear-gradient(160deg,#A8C7FA_0%,#D3E3FD_58%,#E8F0FE_100%)]"
      style={{ minHeight: height, ...(layout.bannerColor ? { background: layout.bannerColor } : {}) }}
    >
      {banner?.image ? (
        <>
          <img
            src={banner.image}
            alt=""
            className={`absolute inset-0 h-full w-full ${layout.bannerFit === "contain" ? "object-contain" : "object-cover"}`}
          />
          <div className="absolute inset-0 bg-white/25" />
        </>
      ) : null}

      <div className="relative z-10 flex flex-col" style={{ minHeight: height }}>
        <div
          className="flex items-center gap-3 px-4"
          style={{ paddingTop: Math.max(2, 16 + header.searchY) }}
        >
          <button
            type="button"
            onClick={() => navigate({ to: "/pay" })}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            aria-label={layout.searchPhrases[0] || "Search"}
            className="press flex min-w-0 flex-1 items-center gap-3 overflow-hidden rounded-full bg-white px-4 shadow-[0_1px_3px_rgba(0,0,0,0.10)]"
            style={{ height: header.searchHeight }}
          >
            <Search size={20} className="shrink-0 text-[#5F6368]" />
            <RotatingPlaceholder
              phrases={layout.searchPhrases}
              interval={layout.searchInterval}
              paused={searchFocused}
            />
          </button>
          <Link
            to="/you"
            aria-label="Your profile"
            className="press shrink-0"
            style={{ transform: `translate(${header.profileX}px, ${header.profileY}px)` }}
          >
            <Avatar
              contact={{ name: profile.name, color: "#3F51B5", photo: profile.photo }}
              size={header.profileSize}
              className="border border-[#C4C7C5]"
            />
          </Link>
        </div>

        {hasText ? (
          <div className="mt-auto max-w-[64%] px-4 pb-4 pt-8">
            {banner.heading ? (
              <h1 className="text-[28px] font-bold leading-[1.1] text-[#1F1F1F]">{banner.heading}</h1>
            ) : null}
            {banner.subtitle ? (
              <p className="mt-2 text-[15px] leading-snug text-[#3C4043]">{banner.subtitle}</p>
            ) : null}
            {banner.cta ? (
              <button type="button" onClick={() => demoToast()} className="press mt-3 flex items-center gap-2">
                <span className="text-[15px] font-medium text-[#0B57D0]">{banner.cta}</span>
                <span className="grid h-8 w-8 place-items-center rounded-full bg-[#0B57D0]">
                  <ArrowRight size={17} className="text-white" />
                </span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="relative z-10 flex justify-center gap-1.5 pb-2">
          {banners.length > 1
            ? banners.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Show banner ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index % banners.length ? "w-4 bg-[#0B57D0]" : "w-1.5 bg-[#0B57D0]/30"
                  }`}
                />
              ))
            : null}
        </div>
      </div>

      {banner?.showArt !== false && !banner?.image ? (
        <div
          className="pointer-events-none absolute -right-2 bottom-0"
          style={{ width: `${Math.round(46 * artScale)}%`, maxWidth: Math.round(210 * artScale) }}
        >
          <CashbackArt className="h-auto w-full" />
        </div>
      ) : null}
    </section>
  );
}
