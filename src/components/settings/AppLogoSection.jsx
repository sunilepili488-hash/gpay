import { useRef, useState } from "react";
import { Download, ImageUp, Trash2 } from "lucide-react";
import PayLogo from "@/components/demo/PayLogo";
import { useCustomize } from "@/lib/demo/customize";

const BLUE = "#0B57D0";

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function shrinkToSquare(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });
  const img = await loadImage(dataUrl);
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.clearRect(0, 0, size, size);
  const scale = Math.min(size / img.width, size / img.height);
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);
  ctx.drawImage(img, (size - width) / 2, (size - height) / 2, width, height);
  return { dataUrl: canvas.toDataURL("image/png"), width: img.width, height: img.height };
}

export default function AppLogoSection() {
  const { logo, setLogo, appName, setAppName } = useCustomize();
  const fileRef = useRef(null);
  const [error, setError] = useState("");
  const [packInfo, setPackInfo] = useState("");

  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const result = await shrinkToSquare(file);
      setError("");
      setLogo(result.dataUrl);
    } catch {
      setError("Could not read this image");
    }
  };

  const drawIcon = async (size, padding) => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = BLUE;
    ctx.fillRect(0, 0, size, size);
    if (logo) {
      try {
        const img = await loadImage(logo);
        const inner = Math.round(size * (1 - padding * 2));
        ctx.drawImage(img, (size - inner) / 2, (size - inner) / 2, inner, inner);
      } catch {
        /* fall back to the letter mark below */
      }
    } else {
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `700 ${Math.round(size * 0.56)}px Roboto, Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("P", size / 2, size / 2 + size * 0.02);
    }
    return canvas.toDataURL("image/png");
  };

  const download = (name, href) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = name;
    link.click();
  };

  const exportPack = async () => {
    setPackInfo("Preparing icons…");
    const any192 = await drawIcon(192, 0);
    const any512 = await drawIcon(512, 0);
    const maskable = await drawIcon(512, 0.1);
    download("app-icon-192.png", any192);
    setTimeout(() => download("app-icon-512.png", any512), 350);
    setTimeout(() => download("app-icon-maskable-512.png", maskable), 700);
    const snippet = JSON.stringify(
      {
        name: (appName || "Pay").trim() || "Pay",
        short_name: (appName || "Pay").trim().slice(0, 12) || "Pay",
        start_url: "/",
        scope: "/",
        display: "standalone",
        background_color: "#FFFFFF",
        theme_color: "#FFFFFF",
        orientation: "portrait",
        icons: [
          { src: "/app-icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
          { src: "/app-icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
          { src: "/app-icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
      null,
      2
    );
    setTimeout(() => {
      download("manifest.webmanifest", `data:application/json;charset=utf-8,${encodeURIComponent(snippet)}`);
      setPackInfo("Icon pack downloaded");
    }, 1050);
  };

  return (
    <section className="mt-4 px-4">
      <div className="mb-4 rounded-[18px] border border-[#DADCE0] p-4">
        <label htmlFor="custom-app-name" className="block text-[14px] font-medium text-[#1F1F1F]">App name</label>
        <input
          id="custom-app-name"
          value={appName}
          maxLength={30}
          onChange={(event) => setAppName(event.target.value)}
          placeholder="Enter your app name"
          className="mt-2 h-11 w-full rounded-xl border border-[#C4C7C5] bg-white px-3 text-[15px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
        />
        <p className="mt-2 text-[12px] leading-snug text-[#5F6368]">
          This name updates the screen title and the name in the install manifest. Reinstall the app to see the new name on an existing installation.
        </p>
      </div>
      <div className="flex items-center gap-4 rounded-[18px] bg-[#F4F7FC] p-4">
        <PayLogo size={72} src={logo} />
        <div className="min-w-0 flex-1">
          <p className="text-[16px] text-[#1F1F1F]">App logo</p>
          <p className="mt-0.5 text-[13px] leading-snug text-[#5F6368]">
            Shown on the splash screen and used for the icon pack.
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="press flex h-10 items-center gap-2 rounded-full border border-[#C4C7C5] px-4 text-[13px] text-[#1F1F1F]"
        >
          <ImageUp size={15} className="text-[#0B57D0]" /> Upload logo
        </button>
        {logo ? (
          <button
            type="button"
            onClick={() => setLogo("")}
            className="press flex h-10 items-center gap-2 rounded-full border border-[#C4C7C5] px-4 text-[13px] text-[#1F1F1F]"
          >
            <Trash2 size={15} className="text-[#C5221F]" /> Remove
          </button>
        ) : null}
        <button
          type="button"
          onClick={exportPack}
          className="press flex h-10 items-center gap-2 rounded-full bg-[#0B57D0] px-4 text-[13px] font-medium text-white"
        >
          <Download size={15} /> Download icon pack
        </button>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml,.svg" onChange={upload} className="hidden" />
      </div>

      {error ? <p className="mt-2 text-[13px] text-[#C5221F]">{error}</p> : null}
      {packInfo ? <p className="mt-2 text-[13px] text-[#5F6368]">{packInfo}</p> : null}

      <p className="mt-3 text-[12px] leading-snug text-[#5F6368]">
        The logo preview and browser icon update immediately. An already installed app may need to be reinstalled before its home-screen icon changes.
      </p>
    </section>
  );
}
