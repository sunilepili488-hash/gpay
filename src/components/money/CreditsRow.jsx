import { Banknote, CreditCard } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";

// Two promo cards. They are not buttons on purpose: tapping does nothing.
export default function CreditsRow() {
  const { layout } = useCustomize();
  const title = layout.money.sectionTitle;

  return (
    <section className="mt-6 px-4">
      <h2 className="text-[#1F1F1F]" style={{ fontSize: title }}>
        Credits for you
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-[24px] bg-[#F4F7FC] p-4">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-white">
            <Banknote size={18} className="text-[#0B57D0]" />
          </span>
          <p className="mt-3 text-[17px] leading-tight text-[#1F1F1F]">Personal loan</p>
          <p className="mt-1 text-[13px] leading-snug text-[#5F6368]">Up to 10 lakh, instant approval</p>
          <span className="mt-3 inline-block text-[15px] font-medium text-[#0B57D0]">Apply</span>
        </div>

        <div className="rounded-[24px] bg-[#F4F7FC] p-4">
          <div className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-white">
              <CreditCard size={18} className="text-[#0B57D0]" />
            </span>
            <span className="rounded-full bg-[#DFF2E0] px-2 py-0.5 text-[11px] font-medium text-[#137333]">
              ₹0 joining fee
            </span>
          </div>
          <p className="mt-3 text-[17px] leading-tight text-[#1F1F1F]">Credit card</p>
          <p className="mt-1 text-[13px] leading-snug text-[#5F6368]">Save up to ₹12,000 yearly</p>
          <span className="mt-3 inline-block text-[15px] font-medium text-[#0B57D0]">Apply</span>
        </div>
      </div>
    </section>
  );
}
