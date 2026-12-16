import { useEffect } from "react";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack, loadFontFamily, registerCustomFont } from "@/lib/demo/fonts";

// Loads every font the layout refers to and applies the global body font.
export default function FontLoader() {
  const { layout } = useCustomize();
  const fonts = layout.fonts || {};
  const receipt = layout.receipt || {};

  useEffect(() => {
    const used = [
      fonts.body,
      layout.txList?.nameFont,
      layout.txList?.amountFont,
      layout.chat?.amountFont,
      layout.chat?.textFont,
      receipt.heading?.font,
      receipt.amount?.font,
      receipt.status?.font,
      receipt.date?.font,
      receipt.cardText?.font,
    ];
    used.forEach((id) => loadFontFamily(id));
    if (fonts.customName && fonts.customData) {
      registerCustomFont(fonts.customName, fonts.customData);
    }
  }, [
    fonts.body,
    fonts.customName,
    fonts.customData,
    layout.txList,
    layout.chat,
    receipt,
  ]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.fontFamily = fontStack(fonts.body || "Roboto");
  }, [fonts.body]);

  return null;
}
