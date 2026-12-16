import { useEffect, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import jsQR from "jsqr";
import { Flashlight, Image as ImageIcon, MoreVertical, QrCode, X } from "lucide-react";
import FakeQr from "@/components/scan/FakeQr";
import { DEMO_USER } from "@/lib/demo/data";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/scan")({
  head: () => ({ meta: [{ title: "Pay – Scan" }] }),
  component: ScanPage,
});

function ScanPage() {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const resumeRef = useRef(() => {});
  const fileRef = useRef(null);

  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [myQr, setMyQr] = useState(false);

  useEffect(() => {
    let stopped = false;
    let interval;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const handleResult = (text) => {
      stopped = true;
      clearInterval(interval);
      if (navigator.vibrate) navigator.vibrate(100);
      setResult(text);
    };

    const scanFrame = () => {
      const video = videoRef.current;
      if (!video || stopped || video.readyState !== 4 || !video.videoWidth) return;
      const width = 320;
      const height = Math.round((video.videoHeight / video.videoWidth) * width) || 320;
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(video, 0, 0, width, height);
      const image = ctx.getImageData(0, 0, width, height);
      const code = jsQR(image.data, width, height, { inversionAttempts: "dontInvert" });
      if (code && code.data) handleResult(code.data);
    };

    resumeRef.current = () => {
      stopped = false;
      clearInterval(interval);
      interval = setInterval(scanFrame, 120);
    };

    const start = async () => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setError("Camera not available. You can still upload a QR image.");
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        interval = setInterval(scanFrame, 120);
      } catch {
        setError("Camera not available. You can still upload a QR image.");
      }
    };

    start();

    return () => {
      stopped = true;
      clearInterval(interval);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, []);

  const toggleTorch = async () => {
    const track = streamRef.current && streamRef.current.getVideoTracks()[0];
    if (!track || !track.getCapabilities || !track.getCapabilities().torch) {
      demoToast();
      return;
    }
    try {
      const current = track.getSettings().torch;
      await track.applyConstraints({ advanced: [{ torch: !current }] });
    } catch {
      demoToast();
    }
  };

  const handleUpload = (event) => {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const image = new window.Image();
      image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(image, 0, 0);
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(data.data, canvas.width, canvas.height);
        if (code && code.data) {
          if (navigator.vibrate) navigator.vibrate(100);
          setResult(code.data);
        } else {
          demoToast("No QR code found in that image");
        }
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-black">
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className="absolute inset-0 h-full w-full object-cover"
      />

      {error ? (
        <div className="absolute inset-0 flex items-center justify-center px-8">
          <p className="max-w-[280px] text-center text-[15px] leading-relaxed text-white">{error}</p>
        </div>
      ) : null}

      <div className="absolute left-0 right-0 top-0 flex items-center justify-between px-3 pt-3">
        <button
          type="button"
          aria-label="Close scanner"
          onClick={() => navigate({ to: "/home" })}
          className="press grid h-11 w-11 place-items-center rounded-full bg-black/30"
        >
          <X size={22} className="text-white" />
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Toggle flashlight"
            onClick={toggleTorch}
            className="press grid h-11 w-11 place-items-center rounded-full bg-black/30"
          >
            <Flashlight size={20} className="text-white" />
          </button>
          <button
            type="button"
            aria-label="My QR code"
            onClick={() => setMyQr(true)}
            className="press grid h-11 w-11 place-items-center rounded-full bg-black/30"
          >
            <QrCode size={20} className="text-white" />
          </button>
          <button
            type="button"
            aria-label="More options"
            onClick={() => demoToast()}
            className="press grid h-11 w-11 place-items-center rounded-full bg-black/30"
          >
            <MoreVertical size={20} className="text-white" />
          </button>
        </div>
      </div>

      {/* scan window */}
      <div className="absolute left-1/2 top-[34%] w-[78%] max-w-[330px] -translate-x-1/2 -translate-y-1/2">
        <div className="relative aspect-square rounded-[28px] shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]">
          <Corner className="left-0 top-0 border-l-[6px] border-t-[6px] border-[#F28B82] rounded-tl-[24px]" />
          <Corner className="right-0 top-0 border-r-[6px] border-t-[6px] border-[#FDD663] rounded-tr-[24px]" />
          <Corner className="bottom-0 right-0 border-b-[6px] border-r-[6px] border-[#34A853] rounded-br-[24px]" />
          <Corner className="bottom-0 left-0 border-b-[6px] border-l-[6px] border-[#4285F4] rounded-bl-[24px]" />
        </div>
      </div>

      <button
        type="button"
        onClick={() => fileRef.current && fileRef.current.click()}
        className="press absolute left-1/2 top-[62%] flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#F1F3F4] px-4 py-2.5 text-[15px] text-[#1F1F1F]"
      >
        <ImageIcon size={18} /> Upload from gallery
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleUpload}
        className="hidden"
        aria-label="Upload a QR image"
      />

      <div className="absolute bottom-0 left-0 right-0 rounded-t-[28px] bg-white px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[#DADCE0]" />

        {result ? (
          <>
            <h2 className="text-[20px] font-medium text-[#1F1F1F]">QR code found</h2>
            <p className="mt-2 break-words rounded-[12px] bg-[#F1F3F4] px-3 py-2 text-[14px] text-[#1F1F1F]">
              {result}
            </p>
            <p className="mt-2 text-[13px] text-[#5F6368]"> only – no payment made</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setResult(null);
                  resumeRef.current();
                }}
                className="press h-12 flex-1 rounded-full bg-[#0B57D0] text-[15px] font-medium text-white"
              >
                Scan again
              </button>
              <button
                type="button"
                onClick={() => navigate({ to: "/home" })}
                className="press h-12 flex-1 rounded-full border border-[#C4C7C5] text-[15px] text-[#1F1F1F]"
              >
                Close
              </button>
            </div>
          </>
        ) : (
          <>
            <h2 className="text-[20px] font-medium text-[#1F1F1F]">Scan any QR code</h2>
            <p className="mt-1 text-[14px] text-[#5F6368]"> scanner – no payment will be made</p>
            <p className="mt-3 text-[11px] uppercase tracking-wide text-[#9AA0A6]">
              No real money moves
            </p>
          </>
        )}
      </div>

      {myQr ? (
        <div className="absolute inset-0 z-40 flex items-center justify-center px-6">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMyQr(false)} />
          <div className="relative w-full max-w-[320px] rounded-[28px] bg-white p-6 text-center">
            <h3 className="text-[18px] font-medium text-[#1F1F1F]">My  QR</h3>
            <p className="mt-1 text-[13px] text-[#5F6368]">{DEMO_USER.upiId}</p>
            <div className="mt-4 flex justify-center">
              <FakeQr size={190} />
            </div>
            <p className="mt-3 text-[12px] text-[#9AA0A6]"> – no real money</p>
            <button
              type="button"
              onClick={() => setMyQr(false)}
              className="press mt-4 h-11 w-full rounded-full bg-[#0B57D0] text-[15px] font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Corner({ className }) {
  return <span className={`absolute h-12 w-12 ${className}`} />;
}
