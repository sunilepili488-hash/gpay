
import { useNavigate } from "@tanstack/react-router";
import SectionTitle from "@/components/demo/SectionTitle";
import { demoToast } from "@/lib/demo/toast";

export default function ManageMoney() {
  const navigate = useNavigate();

  const actions = [
    {
      label: "Check your CIBIL score for free",
      onClick: () => demoToast("CIBIL score is a demo feature"),
    },
    {
      label: "See transaction history",
      onClick: () => navigate({ to: "/transactions" }),
    },
    {
      label: "Check bank balance",
      onClick: () => navigate({ to: "/balance/pin" }),
    },
  ];

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Manage your money</SectionTitle>

      <div
        className="relative mt-2 w-full overflow-hidden"
        style={{ aspectRatio: "393 / 146" }}
        aria-label="Manage your money options"
      >
        {/* Your original SVG design */}
        <img
          src="/manage-money.svg"
          alt=""
          aria-hidden="true"
          draggable="false"
          className="pointer-events-none absolute inset-0 h-full w-full select-none object-fill"
        />

        {/* Transparent clickable areas */}
        {actions.map((action, index) => (
          <button
            key={action.label}
            type="button"
            aria-label={action.label}
            onClick={action.onClick}
            className="press absolute left-0 z-10 block w-full bg-transparent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-[#0B57D0]"
            style={{
              top: `${(index / 3) * 100}%`,
              height: `${100 / 3}%`,
              WebkitTapHighlightColor: "transparent",
            }}
          />
        ))}
      </div>
    </section>
  );
}
