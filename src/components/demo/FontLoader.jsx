import { useEffect } from "react";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";
import { fontStack, loadFontFamily, registerCustomFont } from "@/lib/demo/fonts";

// Keep SSR safe if the customization context has not hydrated a layout yet.
export default function FontLoader() {
  const customize = useCustomize();
  const layout = customize?.layout || DEFAULT_LAYOUT;
  const fonts = layout?.fonts || DEFAULT_LAYOUT.fonts;
  const receipt = layout?.receipt || DEFAULT_LAYOUT.receipt;
  const txList = layout?.txList || DEFAULT_LAYOUT.txList;
  const chat = layout?.chat || DEFAULT_LAYOUT.chat;

  useEffect(() => {
    const used = [
      fonts.body,
      txList.nameFont,
      txList.amountFont,
      chat.amountFont,
      chat.textFont,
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
    txList,
    chat,
    receipt,
  ]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.fontFamily = fontStack(fonts.body || "Roboto");
  }, [fonts.body]);

  return null;
}
