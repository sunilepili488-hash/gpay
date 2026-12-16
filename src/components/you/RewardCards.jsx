import { Trophy, Users } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function RewardCards() {
  const { layout } = useCustomize();
  const scale = layout.you.textScale / 100;
  const iconScale = layout.you.iconScale / 100;
  const amount = Math.round(20 * scale);
  const label = Math.round(13 * scale);
  const iconSize = Math.round(22 * iconScale);

  return (
    <div className="mt-5 grid grid-cols-2 gap-3 px-4">
      <button
        type="button"
        onClick={() => demoToast()}
        className="press flex h-[60px] items-center gap-2 rounded-[30px] bg-[#FFEFD5] px-4 text-left"
      >
        <Trophy size={iconSize} className="shrink-0 text-[#B06000]" />
        <span className="min-w-0">
          <span className="block font-bold leading-tight text-[#1F1F1F]" style={{ fontSize: amount }}>
            ₹400
          </span>
          <span className="block leading-tight text-[#5F6368]" style={{ fontSize: label }}>
            Rewards earned
          </span>
        </span>
      </button>

      <button
        type="button"
        onClick={() => demoToast()}
        className="press flex h-[60px] items-center gap-2 rounded-[30px] bg-[#DDF3FA] px-4 text-left"
      >
        <Users size={iconSize} className="shrink-0 text-[#00707F]" />
        <span className="min-w-0">
          <span className="block font-bold leading-tight text-[#1F1F1F]" style={{ fontSize: amount }}>
            get ₹200
          </span>
          <span className="block leading-tight text-[#5F6368]" style={{ fontSize: label }}>
            Rewards earned
          </span>
        </span>
      </button>
    </div>
  );
}
