import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Share2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import FakeQr from "@/components/scan/FakeQr";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/you_/qr")({
  head: () => ({ meta: [{ title: "Pay – Your QR code" }] }),
  component: YourQrPage,
});

function YourQrPage() {
  const navigate = useNavigate();
  const { profile } = useCustomize();

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-10">
      <div className="flex items-center justify-between px-2 pt-2">
        <BackButton fallback="/you" />
        <button
          type="button"
          onClick={() => demoToast()}
          className="press mr-2 rounded-full border border-[#C4C7C5] px-4 py-2 text-[14px] text-[#1F1F1F]"
        >
          Share
        </button>
      </div>

      <div className="flex flex-col items-center px-6 pt-4">
        <p className="text-[22px] text-[#1F1F1F]">Your QR code</p>
        <p className="mt-1 text-center text-[14px] text-[#5F6368]">
          Scan to pay {profile.name}
        </p>

        <div className="mt-6 rounded-[24px] border border-[#DADCE0] bg-white p-4">
          <FakeQr size={240} />
        </div>

        <p className="mt-5 text-[20px] font-medium text-[#1F1F1F]">{profile.name}</p>
        <p className="text-[15px] text-[#5F6368]">{profile.upiId}</p>

        <p className="mt-4 rounded-full bg-[#FEF7E0] px-4 py-1.5 text-[12px] font-medium text-[#B06000]">
          Not a real payment QR
        </p>

        <button
          type="button"
          onClick={() => demoToast()}
          className="press mt-8 flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0B57D0] text-[16px] font-medium text-white"
        >
          <Share2 size={18} /> Share
        </button>

        <button
          type="button"
          onClick={() => navigate({ to: "/you" })}
          className="mt-3 text-[15px] text-[#0B57D0]"
        >
          Back to You
        </button>
      </div>
    </div>
  );
}
