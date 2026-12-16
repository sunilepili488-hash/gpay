import { useEffect, useState } from "react";
import PayLogo from "./PayLogo";

const LOGO_KEY = "pay.logo";

// Server-rendered splash so there is no grey flash before JS loads. It fades
// out on its own after ~2.5s (pure CSS), so it also works without hydration.
export default function Splash() {
  const [logo, setLogo] = useState("");
  const [appName, setAppName] = useState("Pay");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LOGO_KEY);
      if (saved) setLogo(saved);
      const savedName = window.localStorage.getItem("pay.appName");
      if (savedName) setAppName(savedName);
    } catch {
      /* storage blocked */
    }
  }, []);

  return (
    <div className="splash-screen fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white">
      <PayLogo size={104} src={logo} />
      <div className="absolute inset-x-0 bottom-[calc(56px+env(safe-area-inset-bottom))] flex flex-col items-center gap-1">
        <p className="text-[20px] font-medium text-[#5F6368]">{appName}</p>
      </div>
    </div>
  );
}
