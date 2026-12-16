import { ChevronRight } from "lucide-react";
import ScratchArt from "./ScratchArt";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";

// Sits under the latest outgoing payment, same width / radius / shadow.
export default function ScratchCardTeaser({ onOpen }) {
  const { layout } = useCustomize();
  const chat = layout.chat;

  return (
    <button
      type="button"
      onClick={onOpen}
      className="press ml-auto mt-3 block text-left shadow-[0_2px_8px_rgba(0,0,0,0.15)]"
      style={{
        width: `${chat.width}%`,
        borderRadius: chat.radius,
        padding: `${chat.padding}px ${chat.padding + 2}px`,
        backgroundColor: "#FFFFFF",
        fontFamily: fontStack(chat.textFont),
      }}
    >
      <p className="leading-snug text-[#1F1F1F]" style={{ fontSize: chat.title }}>
        You earned a scratch card!
      </p>
      <div className="mt-3 overflow-hidden rounded-[20px] bg-[#E8F0FE] p-3">
        <ScratchArt />
      </div>
      <div
        className="mt-3 flex items-center justify-between text-[#1F1F1F]"
        style={{ fontSize: chat.status }}
      >
        <span>Tap to view</span>
        <ChevronRight size={18} className="shrink-0" />
      </div>
    </button>
  );
}
