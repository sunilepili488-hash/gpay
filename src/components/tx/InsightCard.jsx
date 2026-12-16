import { DEMO_TODAY } from "@/lib/demo/data";
import { parseISO } from "@/lib/demo/format";

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sept", "Oct", "Nov", "Dec"];

// The six months ending with the demo's current month.
function lastSixMonths() {
  const out = [];
  for (let back = 5; back >= 0; back -= 1) {
    let m = DEMO_TODAY.m - back;
    let y = DEMO_TODAY.y;
    while (m <= 0) {
      m += 12;
      y -= 1;
    }
    out.push({ y, m, label: MONTHS_SHORT[m - 1] });
  }
  return out;
}

export default function InsightCard({ transactions = [] }) {
  const months = lastSixMonths();
  const chartHeight = 92;

  const totals = months.map(({ y, m }) =>
    transactions.reduce((sum, t) => {
      if (t.direction !== "out") return sum;
      const date = parseISO(t.dateISO);
      return date.y === y && date.m === m ? sum + Number(t.amount || 0) : sum;
    }, 0)
  );

  const max = Math.max(1, ...totals);
  const bars = months.map((month, i) => ({
    ...month,
    height: Math.max(6, Math.round((totals[i] / max) * chartHeight)),
    current: i === months.length - 1,
  }));

  const past = totals.slice(0, -1);
  const average = past.reduce((a, b) => a + b, 0) / (past.length || 1);
  const averageHeight = Math.max(4, Math.round((average / max) * chartHeight));
  const averageText = average.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const rangeLabel = `${months[0].label}–${months[months.length - 2].label}`;

  return (
    <div className="mx-4 rounded-[24px] bg-[#F1F4FB] px-4 py-5">
      <p className="text-center text-[15px] text-[#1F1F1F]">
        Average spend for {rangeLabel} was ₹{averageText}
      </p>

      <div className="relative mt-5" style={{ height: chartHeight }}>
        <div
          className="absolute inset-x-0 border-t border-dashed border-[#9AA0A6]"
          style={{ bottom: averageHeight }}
        />
        <div className="flex h-full items-end gap-1">
          {bars.map((bar, i) => (
            <div key={bar.label} className="flex h-full flex-1 items-end justify-center">
              <div
                className="w-[26px] rounded-full"
                style={{ height: bar.height, backgroundColor: bar.current ? "#00344D" : "#00A0BB" }}
                title={`${bar.label}: ₹${totals[i]}`}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-2 flex gap-1">
        {bars.map((bar) => (
          <span key={bar.label} className="flex-1 text-center text-[13px] text-[#3C4043]">
            {bar.label}
          </span>
        ))}
      </div>
    </div>
  );
}
