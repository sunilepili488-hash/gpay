import { CreditCard, PieChart, Wallet } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function CreditCardsSection() {
  const { layout } = useCustomize();
  const size = layout.sections.cards;
  const iconSize = layout.sections.iconCards;
  const textSettings = layout.homeText?.bills || {};
  const tileText = (id) => textSettings[id] || {};

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Credit cards &amp; loans</SectionTitle>

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
        <Tile
          iconId="cards.flex"
          icon={CreditCard}
          label="Flex credit card"
          onClick={() => demoToast()}
          size={size}
          iconSize={iconSize}
          labelSize={tileText("cards.flex").size || 13}
          labelWeight={tileText("cards.flex").weight || 400}
          badge={
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#E6F4EA] px-2 py-[2px] text-[10px] font-medium text-[#137333]">
              15% back
            </span>
          }
        />
        <Tile iconId="cards.loan" icon={Wallet} label="Personal loan" onClick={() => demoToast()} size={size} iconSize={iconSize} labelSize={tileText("cards.loan").size || 13} labelWeight={tileText("cards.loan").weight || 400} />
        <Tile iconId="cards.score" icon={PieChart} label="Credit score" onClick={() => demoToast()} size={size} iconSize={iconSize} labelSize={tileText("cards.score").size || 13} labelWeight={tileText("cards.score").weight || 400} />
      </div>
    </section>
  );
}
