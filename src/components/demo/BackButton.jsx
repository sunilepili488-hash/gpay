import { useRouter } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function BackButton({ fallback = "/home", className = "" }) {
  const router = useRouter();

  const goBack = () => {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: fallback });
    }
  };

  return (
    <button
      type="button"
      aria-label="Back"
      onClick={goBack}
      className={`press grid h-11 w-11 place-items-center rounded-full ${className}`}
    >
      <ArrowLeft size={24} className="text-[#1F1F1F]" />
    </button>
  );
}
