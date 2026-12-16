import { Link, useRouterState } from "@tanstack/react-router";
import { Home, IndianRupee } from "lucide-react";
import AppIcon from "./AppIcon";
import Avatar from "./Avatar";
import { useCustomize } from "@/lib/demo/customize";

export default function BottomNav() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { profile } = useCustomize();
  const isHome = pathname.startsWith("/home");
  const isMoney = pathname.startsWith("/money");
  const isYou = pathname.startsWith("/you");

  return (
    <nav className="fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 border-t border-black/5 bg-[#EEF2FA]">
      <div className="flex h-[72px] items-stretch">
        <Link
          to="/home"
          aria-label="Home"
          className="flex flex-1 flex-col items-center justify-center gap-1"
        >
          <span
            className={`grid h-8 w-16 place-items-center rounded-full transition-colors ${
              isHome ? "bg-[#C2E7FF]" : "bg-transparent"
            }`}
          >
            <AppIcon id="nav.home" icon={Home} size={22} strokeWidth={2} color={isHome ? "#0B57D0" : "#3C4043"} label="Home tab" />
          </span>
          <span className={`text-[12px] ${isHome ? "font-medium text-[#0B57D0]" : "text-[#3C4043]"}`}>
            Home
          </span>
        </Link>

        <Link
          to="/money"
          aria-label="Money"
          className="flex flex-1 flex-col items-center justify-center gap-1"
        >
          <span
            className={`grid h-8 w-16 place-items-center rounded-full transition-colors ${
              isMoney ? "bg-[#00344D]" : "bg-transparent"
            }`}
          >
            <span
              className={`grid h-[22px] w-[22px] place-items-center rounded-full border-[1.5px] ${
                isMoney ? "border-white bg-white" : "border-[#3C4043]"
              }`}
            >
              <AppIcon
                id="nav.money"
                icon={IndianRupee}
                size={12}
                strokeWidth={2.4}
                color={isMoney ? "#00344D" : "#3C4043"}
                label="Money tab"
              />
            </span>
          </span>
          <span className={`text-[12px] ${isMoney ? "font-bold text-[#00344D]" : "text-[#3C4043]"}`}>
            Money
          </span>
        </Link>

        <Link
          to="/you"
          aria-label="You"
          className="flex flex-1 flex-col items-center justify-center gap-1"
        >
          <span
            className={`grid h-8 w-16 place-items-center rounded-full transition-colors ${
              isYou ? "bg-[#C2E7FF]" : "bg-transparent"
            }`}
          >
            <Avatar contact={{ name: profile.name, color: "#3F51B5", photo: profile.photo }} size={24} />
          </span>
          <span className={`text-[12px] ${isYou ? "font-medium text-[#0B57D0]" : "text-[#3C4043]"}`}>
            You
          </span>
        </Link>
      </div>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
