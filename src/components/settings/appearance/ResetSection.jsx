import { RotateCcw } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";

// Restores only the layout keys that belong to one settings group.
export default function ResetSection({ keys, label = "Reset section" }) {
  const { resetLayoutSection } = useCustomize();

  return (
    <button
      type="button"
      onClick={() => resetLayoutSection(keys)}
      className="press mt-2 flex items-center gap-1.5 text-[13px] font-medium text-[#0B57D0]"
    >
      <RotateCcw size={14} /> {label}
    </button>
  );
}
