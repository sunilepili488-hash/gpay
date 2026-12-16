import { CreditCard, Landmark, Plus, Zap } from "lucide-react";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function PaymentMethodsCard() {
  const { layout } = useCustomize();
  const scale = layout.you.textScale / 100;
  const iconScale = layout.you.iconScale / 100;
  const title = Math.round(17 * scale);
  const label = Math.round(15 * scale);
  const sub = Math.round(13 * scale);
  const glyph = Math.round(30 * iconScale);
  const circle = Math.round(56 * iconScale);

  return (
    <section className="mt-4 px-4">
      <div className="rounded-[28px] bg-[#F4F7FC] px-4 py-4">
        <button
          type="button"
          onClick={() => demoToast()}
          className="press flex w-full items-center justify-between text-left"
        >
          <span className="font-medium text-[#1F1F1F]" style={{ fontSize: title }}>
            Set up payment methods 2/3
          </span>
          <span className="text-[#0B57D0]" style={{ fontSize: title + 3 }}>
            ›
          </span>
        </button>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => demoToast()}
            className="press flex min-w-0 flex-col items-center gap-1.5 text-center"
          >
            <span
              className="grid place-items-center rounded-full bg-white"
              style={{ width: circle, height: circle }}
            >
              <Landmark size={glyph} className="text-[#0B57D0]" />
            </span>
            <span className="leading-tight text-[#1F1F1F]" style={{ fontSize: label }}>
              Bank account
            </span>
            <span className="leading-tight text-[#5F6368]" style={{ fontSize: sub }}>
              3 accounts
            </span>
          </button>

          <button
            type="button"
            onClick={() => demoToast()}
            className="press flex min-w-0 flex-col items-center gap-1.5 text-center"
          >
            <span
              className="relative grid place-items-center rounded-full border border-dashed border-[#9AA0A6]"
              style={{ width: circle, height: circle }}
            >
              <span
                className="relative grid place-items-center rounded-full bg-[#D3E3FD]"
                style={{ width: Math.round(circle * 0.72), height: Math.round(circle * 0.72) }}
              >
                <CreditCard size={Math.round(glyph * 0.8)} className="text-[#0B57D0]" />
                <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full bg-[#0B57D0] text-white">
                  <Plus size={10} />
                </span>
              </span>
            </span>
            <span className="leading-tight text-[#1F1F1F]" style={{ fontSize: label }}>
              RuPay credit card
            </span>
            <span className="leading-tight text-[#5F6368]" style={{ fontSize: sub }}>
              Pay with UPI
            </span>
          </button>

          <button
            type="button"
            onClick={() => demoToast()}
            className="press flex min-w-0 flex-col items-center gap-1.5 text-center"
          >
            <span
              className="grid place-items-center rounded-full bg-white"
              style={{ width: circle, height: circle }}
            >
              <Zap size={glyph} className="text-[#0B57D0]" />
            </span>
            <span className="leading-tight text-[#1F1F1F]" style={{ fontSize: label }}>
              Lite
            </span>
            <span className="font-medium leading-tight text-[#C2410C]" style={{ fontSize: sub }}>
              Balance: 200
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
