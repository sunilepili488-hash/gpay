
import SizeControl from "../SizeControl";
import FontPicker from "../FontPicker";
import ResetSection from "./ResetSection";
import { useCustomize } from "@/lib/demo/customize";
import { DEFAULT_LAYOUT } from "@/lib/demo/layoutDefaults";

export default function ChatControls() {
  const { layout, setLayout } = useCustomize();

  const chat = layout.chat;

  const set = (patch) =>
    setLayout({
      chat: {
        ...chat,
        ...patch,
      },
    });

  return (
    <section>
      {/* Chat Payment Cards */}
      <h2 className="mt-6 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Chat payment cards
      </h2>

      <SizeControl
        label="Card width"
        hint="Share of the chat width. The scratch card follows it too."
        value={chat.width ?? 62}
        min={45}
        max={90}
        unit="%"
        onChange={(width) => set({ width })}
        onReset={() => set({ width: DEFAULT_LAYOUT.chat.width })}
      />

      <SizeControl
        label="Card padding"
        value={chat.padding ?? 20}
        min={8}
        max={28}
        onChange={(padding) => set({ padding })}
        onReset={() => set({ padding: DEFAULT_LAYOUT.chat.padding })}
      />

      <SizeControl
        label="Amount size"
        value={chat.amount ?? 40}
        min={18}
        max={56}
        onChange={(amount) => set({ amount })}
        onReset={() => set({ amount: DEFAULT_LAYOUT.chat.amount })}
      />

      <SizeControl
        label="Title text size"
        value={chat.title ?? 20}
        min={12}
        max={28}
        onChange={(title) => set({ title })}
        onReset={() => set({ title: DEFAULT_LAYOUT.chat.title })}
      />

      {/* Contact Header Customization */}
      <h2 className="mt-8 border-t border-[#E0E3E7] pt-5 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Contact header customization
      </h2>

      <SizeControl
        label="Header avatar size"
        hint="Adjust the circular contact profile image."
        value={chat.headerAvatar ?? 44}
        min={28}
        max={64}
        onChange={(headerAvatar) => set({ headerAvatar })}
        onReset={() =>
          set({
            headerAvatar: DEFAULT_LAYOUT.chat.headerAvatar,
          })
        }
      />

      <SizeControl
        label="Contact name size"
        hint="Adjust the name displayed beside the avatar."
        value={chat.headerNameSize ?? 18}
        min={12}
        max={26}
        onChange={(headerNameSize) => set({ headerNameSize })}
        onReset={() =>
          set({
            headerNameSize: DEFAULT_LAYOUT.chat.headerNameSize,
          })
        }
      />

      <SizeControl
        label="Phone number size"
        hint="Adjust the phone number displayed below the name."
        value={chat.headerPhoneSize ?? 13}
        min={10}
        max={20}
        onChange={(headerPhoneSize) => set({ headerPhoneSize })}
        onReset={() =>
          set({
            headerPhoneSize: DEFAULT_LAYOUT.chat.headerPhoneSize,
          })
        }
      />

      {/* Payment Card Text */}
      <h2 className="mt-8 border-t border-[#E0E3E7] pt-5 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Payment card appearance
      </h2>

      <SizeControl
        label="Status text size"
        value={chat.status ?? 17}
        min={10}
        max={24}
        onChange={(status) => set({ status })}
        onReset={() =>
          set({ status: DEFAULT_LAYOUT.chat.status })
        }
      />

      <SizeControl
        label="Card corner radius"
        value={chat.radius ?? 28}
        min={8}
        max={32}
        onChange={(radius) => set({ radius })}
        onReset={() =>
          set({ radius: DEFAULT_LAYOUT.chat.radius })
        }
      />

      <SizeControl
        label="App bar corner radius"
        value={chat.appBarRadius ?? 24}
        min={0}
        max={36}
        onChange={(appBarRadius) => set({ appBarRadius })}
        onReset={() =>
          set({
            appBarRadius: DEFAULT_LAYOUT.chat.appBarRadius,
          })
        }
      />

      {/* Background Colour */}
      <div className="flex items-center justify-between border-b border-[#F1F3F4] py-4">
        <span className="text-[16px] text-[#1F1F1F]">
          Chat background colour
        </span>

        <span className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Chat background colour"
            value={chat.bg || "#FFFFFF"}
            onChange={(event) =>
              set({ bg: event.target.value })
            }
            className="h-8 w-12 cursor-pointer rounded-[8px] border border-[#C4C7C5] bg-white"
          />

          <button
            type="button"
            onClick={() =>
              set({ bg: DEFAULT_LAYOUT.chat.bg })
            }
            className="press text-[13px] font-medium text-[#0B57D0]"
          >
            Reset
          </button>
        </span>
      </div>

      <SizeControl
        label="Gap between cards"
        value={chat.gap ?? 24}
        min={8}
        max={32}
        onChange={(gap) => set({ gap })}
        onReset={() =>
          set({ gap: DEFAULT_LAYOUT.chat.gap })
        }
      />

      {/* Fonts */}
      <h2 className="mt-8 border-t border-[#E0E3E7] pt-5 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Chat typography
      </h2>

      <FontPicker
        label="Amount font"
        value={chat.amountFont}
        onChange={(amountFont) => set({ amountFont })}
      />

      <FontPicker
        label="Card text font"
        value={chat.textFont}
        onChange={(textFont) => set({ textFont })}
      />

      {/* Reset */}
      <ResetSection keys={["chat"]} />
    </section>
  );
}
