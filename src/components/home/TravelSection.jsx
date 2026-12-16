import { Bus, Plane, Train } from "lucide-react";
import SectionTitle from "@/components/demo/SectionTitle";
import Tile from "@/components/demo/Tile";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function TravelSection() {
  const { layout } = useCustomize();
  const size = layout.sections.travel;
  const iconSize = layout.sections.iconTravel;

  return (
    <section className="mt-7 px-4">
      <SectionTitle>Travel</SectionTitle>

      <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-4">
        <Tile iconId="travel.trains" icon={Train} label="Trains" onClick={() => demoToast()} size={size} iconSize={iconSize} />
        <Tile iconId="travel.buses" icon={Bus} label="Buses" onClick={() => demoToast()} size={size} iconSize={iconSize} />
        <Tile iconId="travel.flights" icon={Plane} label="Flights" onClick={() => demoToast()} size={size} iconSize={iconSize} />
      </div>
    </section>
  );
}
