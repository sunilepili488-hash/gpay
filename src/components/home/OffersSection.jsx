import { BadgePercent, HeartHandshake, MailOpen, Trophy } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function OffersSection() {
  const { layout } = useCustomize();
  const size = layout.sections.offers;
  const iconSize = layout.sections.iconOffers;

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Offers &amp; rewards</SectionTitle>

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
        <Tile
          iconId="rewards.rewards"
          icon={Trophy}
          label="Rewards"
          onClick={() => demoToast()}
          size={size}
          iconSize={iconSize}
          tone="#FDF1D6"
          iconColor="#B06000"
          badge={
            <span className="absolute right-0 top-0 h-[10px] w-[10px] rounded-full border-2 border-white bg-[#0B57D0]" />
          }
        />
        <Tile
          iconId="rewards.offers"
          icon={BadgePercent}
          label="Offers"
          onClick={() => demoToast()}
          size={size}
          iconSize={iconSize}
          tone="#F3E8FD"
          iconColor="#7B3FB5"
        />
        <Tile
          iconId="rewards.referrals"
          icon={MailOpen}
          label="Referrals"
          onClick={() => demoToast()}
          size={size}
          iconSize={iconSize}
          tone="#D9F1F7"
          iconColor="#00707F"
        />
        <Tile
          iconId="rewards.pocket"
          icon={HeartHandshake}
          label="Pocket money"
          onClick={() => demoToast()}
          size={size}
          iconSize={iconSize}
          tone="#FDF0CC"
          iconColor="#9A6B00"
        />
      </div>
    </section>
  );
}
