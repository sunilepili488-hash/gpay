import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useCustomize } from "@/lib/demo/customize";

// Keeps the browser title, favicon, Apple title and install manifest in sync.
export default function BrandAssets() {
  const { logo, appName } = useCustomize();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const name = (appName || "Pay").trim() || "Pay";
    document.title = name;

    const appleTitle = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (appleTitle) appleTitle.setAttribute("content", name);

    const icon = document.querySelector('link[rel="icon"]');
    if (icon) icon.setAttribute("href", logo || "/logo.svg");
    const apple = document.querySelector('link[rel="apple-touch-icon"]');
    if (apple) apple.setAttribute("href", logo || "/logo-512.png");

    // Chromium-based browsers read the app name from the linked web manifest.
    const manifest = {
      name,
      short_name: name.slice(0, 12),
      description: `${name} app`,
      start_url: "/",
      scope: "/",
      display: "standalone",
      background_color: "#FFFFFF",
      theme_color: "#FFFFFF",
      orientation: "portrait",
      icons: [
        { src: logo || "/logo-192.png", sizes: "192x192", type: logo ? "image/png" : "image/png", purpose: "any" },
        { src: logo || "/logo-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
        { src: logo || "/logo-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      ],
    };
    const blob = new Blob([JSON.stringify(manifest)], { type: "application/manifest+json" });
    const manifestUrl = URL.createObjectURL(blob);
    let link = document.querySelector('link[rel="manifest"]');
    if (!link) {
      link = document.createElement("link");
      link.rel = "manifest";
      document.head.appendChild(link);
    }
    const previous = link.href.startsWith("blob:") ? link.href : null;
    link.href = manifestUrl;
    return () => {
      URL.revokeObjectURL(manifestUrl);
      if (previous) URL.revokeObjectURL(previous);
    };
  }, [logo, appName, pathname]);

  return null;
}
