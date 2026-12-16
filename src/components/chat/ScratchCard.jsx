import { useEffect, useRef, useState } from "react";
import { Sparkles, X } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";

export default function ScratchCard({ open, onClose }) {
  const { layout } = useCustomize();
  const panelWidth = Math.min(400, Math.max(280, Math.round((340 * layout.chat.width) / 75)));
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    if (!open) {
      setRevealed(false);
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, "#D3E3FD");
    gradient.addColorStop(1, "#AECBFA");
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = "#0B57D0";
    ctx.font = "600 18px Roboto, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Scratch here to reveal", width / 2, height / 2 + 6);
  }, [open]);

  if (!open) return null;

  const paint = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const ctx = canvas.getContext("2d");
    const x = ((event.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((event.clientY - rect.top) / rect.height) * canvas.height;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    setRevealed(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative w-full rounded-[28px] bg-white p-5" style={{ maxWidth: panelWidth }}>
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-medium text-[#1F1F1F]">Your scratch card</h3>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="press grid h-9 w-9 place-items-center rounded-full bg-[#F1F3F4]"
          >
            <X size={18} className="text-[#1F1F1F]" />
          </button>
        </div>

        <div className="relative mt-4 overflow-hidden rounded-[20px] border border-[#D3E3FD] bg-white">
          <div className="flex h-[150px] flex-col items-center justify-center gap-1">
            <Sparkles size={26} className="text-[#0B57D0]" />
            <p className="text-[22px] font-bold text-[#1F1F1F]">₹5  cashback</p>
            <p className="text-[13px] text-[#5F6368]"> only – no real money</p>
          </div>
          <canvas
            ref={canvasRef}
            width={300}
            height={150}
            className="absolute inset-0 h-full w-full touch-none"
            onPointerDown={(event) => {
              drawing.current = true;
              paint(event);
            }}
            onPointerMove={(event) => {
              if (drawing.current) paint(event);
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
            onPointerLeave={() => {
              drawing.current = false;
            }}
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="press mt-4 h-12 w-full rounded-full bg-[#0B57D0] text-[16px] font-medium text-white"
        >
          {revealed ? "Collect ()" : "Close"}
        </button>
      </div>
    </div>
  );
}
