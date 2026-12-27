import { HeadContent, Outlet, Scripts, createRootRoute } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { NotFound } from "@/components/NotFound";
import { Toaster } from "@/components/ui/sonner";
import { DemoProvider } from "@/lib/demo/store";
import { CustomizeProvider } from "@/lib/demo/customize";
import AppFrame from "@/components/demo/AppFrame";
import FontLoader from "@/components/demo/FontLoader";
import BrandAssets from "@/components/demo/BrandAssets";
import Splash from "@/components/demo/Splash";
import appCss from "@/index.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: "Pay – payments app" },
      { name: "description", content: "Pay is a UI of a UPI-style payments app. No real money moves." },
      { name: "theme-color", content: "#FFFFFF" },
      { name: "google", content: "notranslate" },
      { name: "mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-capable", content: "yes" },
      { name: "apple-mobile-web-app-title", content: "Pay" },
      { name: "apple-mobile-web-app-status-bar-style", content: "default" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&family=Roboto:wght@400;500;700&display=swap",
      },
      { rel: "manifest", href: "/manifest.webmanifest" },
      { rel: "icon", type: "image/svg+xml", href: "/logo.svg" },
      { rel: "apple-touch-icon", sizes: "180x180", href: "/logo-512.png" },
      { rel: "stylesheet", href: appCss },
    ],
  }),
  errorComponent: DefaultCatchBoundary,
  notFoundComponent: () => <NotFound />,
  shellComponent: RootDocument,
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <DemoProvider>
        <CustomizeProvider>
          <FontLoader />
          <BrandAssets />
          <AppFrame>
            <Outlet />
          </AppFrame>
        </CustomizeProvider>
      </DemoProvider>
      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: "#202124",
            color: "#ffffff",
            border: "none",
            borderRadius: "999px",
            fontSize: "14px",
            padding: "10px 18px",
            width: "auto",
          },
        }}
      />
    </>
  );
}

// The document. There is no index.html: the server renders <html> from here.
function RootDocument({ children }) {
  return (
    <html lang="en" translate="no">
      <head>
        <HeadContent />
        <script
          dangerouslySetInnerHTML={{
            __html: "try { if (localStorage.getItem('pay.splashEnabled') !== 'true') document.documentElement.dataset.splashOff = 'true'; } catch (e) { document.documentElement.dataset.splashOff = 'true'; }",
          }}
        />
      </head>
      <body>
        {children}
        <Splash />
        <Scripts />
      </body>
    </html>
  );
}
