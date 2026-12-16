import { ChevronRight } from "lucide-react";
import AppIcon from "@/components/demo/AppIcon";

export default function SettingsRow({ id, icon, title, subtitle, right, onClick, last = false }) {
  const content = (
    <>
      {icon ? <AppIcon id={id} icon={icon} size={22} color="#0B57D0" label={title} /> : null}
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[17px] leading-tight text-[#1F1F1F]">{title}</span>
        {subtitle ? (
          <span className="mt-0.5 block text-[13px] leading-snug text-[#5F6368]">{subtitle}</span>
        ) : null}
      </span>
      {right ?? (onClick ? <ChevronRight size={20} className="shrink-0 text-[#5F6368]" /> : null)}
    </>
  );

  const className = `flex w-full items-center gap-4 py-4 ${last ? "" : "border-b border-[#F1F3F4]"}`;

  if (!onClick) return <div className={className}>{content}</div>;

  return (
    <button type="button" onClick={onClick} className={`press ${className}`}>
      {content}
    </button>
  );
}
