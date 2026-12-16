import { useRef } from "react";
import { useNavigate } from "@tanstack/react-router";
import { CheckCircle2, MoreVertical, QrCode } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import YouArt from "./YouArt";
import { useCustomize } from "@/lib/demo/customize";
import { fileToDataUrl } from "@/lib/demo/image";
import { demoToast } from "@/lib/demo/toast";

export default function YouHeader() {
  const navigate = useNavigate();
  const { profile, setProfile, layout } = useCustomize();
  const fileRef = useRef(null);

  const textScale = layout.you.textScale / 100;
  const iconScale = layout.you.iconScale / 100;
  const text = (px) => Math.round(px * textScale);
  const icon = (px) => Math.round(px * iconScale);

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const photo = await fileToDataUrl(file, 320);
      setProfile({ photo });
    } catch {
      demoToast("Could not use this photo");
    }
    event.target.value = "";
  };

  return (
    <header className="relative overflow-hidden rounded-b-[24px]">
      <YouArt />

      <div className="relative flex flex-col px-4 pb-4 pt-1" style={{ minHeight: "28dvh" }}>
        <div className="flex justify-end">
          <button
            type="button"
            aria-label="More options"
            onClick={() => demoToast()}
            className="press grid h-10 w-10 place-items-center rounded-full"
          >
            <MoreVertical size={icon(22)} className="text-[#A0A0A0]" />
          </button>
        </div>

        <div className="mt-1 flex items-start gap-3">
          <div className="min-w-0 flex-1 pt-1">
            <h1
              className="truncate font-normal leading-[1.05] text-[#1F1F1F]"
              style={{ fontSize: text(34) }}
            >
              {profile.name}
            </h1>
            <p className="mt-3 text-[#5F6368]" style={{ fontSize: text(14) }}>
              UPI ID:
            </p>
            <p className="truncate text-[#1F1F1F]" style={{ fontSize: text(16) }}>
              {profile.upiId}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-[#1F1F1F]" style={{ fontSize: text(16) }}>
                {profile.phone}
              </span>
              <span
                className="inline-flex items-center gap-1 rounded-full bg-[#D1E4FF] px-2.5 py-1 font-medium text-[#004A77]"
                style={{ fontSize: text(14) }}
              >
                <CheckCircle2 size={icon(13)} /> UPI number
              </span>
            </div>
          </div>

          <div className="relative shrink-0">
            <button
              type="button"
              aria-label="Change profile photo"
              onClick={() => fileRef.current?.click()}
              className="press block"
            >
              <Avatar
                contact={{ name: profile.name, color: "#3F51B5", photo: profile.photo }}
                size={118}
                letterSize={text(40)}
                className="border-2 border-[#C4C7C5]"
              />
            </button>
            <button
              type="button"
              aria-label="Your QR code"
              onClick={() => navigate({ to: "/you/qr" })}
              className="press absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full border border-[#DADCE0] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.12)]"
            >
              <QrCode size={icon(18)} className="text-[#1F1F1F]" />
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              aria-label="Upload profile photo"
              onChange={pickPhoto}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
