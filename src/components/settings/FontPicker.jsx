import { useRef, useState } from "react";
import { Upload } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import {
  FONT_OPTIONS,
  fontNameFromFile,
  registerCustomFont,
  requestGoogleFamily,
} from "@/lib/demo/fonts";
import { demoToast } from "@/lib/demo/toast";

// Family picker: the built-in list, an uploaded .ttf/.otf/.woff2 or any
// Google Fonts family typed by hand.
export default function FontPicker({ label, value, onChange }) {
  const { layout, setLayout } = useCustomize();
  const [family, setFamily] = useState("");
  const fileRef = useRef(null);
  const known = FONT_OPTIONS.some((font) => font.id === value);

  const upload = (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 1024 * 1024) {
      demoToast("Font file is too large (max 1 MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const data = String(reader.result || "");
      const name = fontNameFromFile(file.name);
      const ok = await registerCustomFont(name, data);
      if (!ok) {
        demoToast("Could not read this font");
        return;
      }
      setLayout({ fonts: { ...layout.fonts, customName: name, customData: data } });
      onChange(name);
      demoToast("Font added");
    };
    reader.readAsDataURL(file);
  };

  const useFamily = () => {
    const name = family.trim();
    if (!name) return;
    requestGoogleFamily(name);
    onChange(name);
    setFamily("");
  };

  return (
    <div className="border-b border-[#F1F3F4] py-3">
      <span className="text-[14px] text-[#1F1F1F]">{label}</span>

      <div className="mt-1 flex items-center gap-2">
        <select
          value={value || "Roboto"}
          aria-label={label}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 min-w-0 flex-1 rounded-[10px] border border-[#C4C7C5] bg-white px-2 text-[14px] text-[#1F1F1F] outline-none focus:border-[#0B57D0]"
        >
          {FONT_OPTIONS.map((font) => (
            <option key={font.id} value={font.id}>
              {font.id}
            </option>
          ))}
          {!known && value ? <option value={value}>{value} (custom)</option> : null}
        </select>
        <button
          type="button"
          aria-label="Upload a font file"
          onClick={() => fileRef.current?.click()}
          className="press grid h-10 w-10 shrink-0 place-items-center rounded-[10px] border border-[#C4C7C5]"
        >
          <Upload size={16} className="text-[#0B57D0]" />
        </button>
      </div>

      <div className="mt-2 flex items-center gap-2">
        <input
          value={family}
          placeholder="Google Fonts family, e.g. Lora"
          aria-label={`${label} custom family`}
          onChange={(event) => setFamily(event.target.value)}
          className="h-9 min-w-0 flex-1 rounded-[10px] bg-[#F4F7FC] px-3 text-[13px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
        />
        <button
          type="button"
          onClick={useFamily}
          className="press h-9 shrink-0 rounded-[10px] border border-[#C4C7C5] px-3 text-[13px] text-[#1F1F1F]"
        >
          Use
        </button>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept=".ttf,.otf,.woff2,font/*"
        className="hidden"
        aria-label="Font file"
        onChange={upload}
      />
      <p className="mt-1 text-[11px] text-[#5F6368]">{value || "Roboto"} · falls back to Roboto</p>
    </div>
  );
}
