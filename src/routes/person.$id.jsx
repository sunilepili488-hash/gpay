import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { MoreVertical, Phone } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import Avatar from "@/components/demo/Avatar";
import PaymentCard from "@/components/chat/PaymentCard";
import ScratchCardTeaser from "@/components/chat/ScratchCardTeaser";
import ScratchCard from "@/components/chat/ScratchCard";
import ChatComposer from "@/components/chat/ChatComposer";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { fontStack } from "@/lib/demo/fonts";
import { chatTimeLabel, parseISO } from "@/lib/demo/format";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/person/$id")({
  head: () => ({ meta: [{ title: "Pay – Chat" }] }),
  component: PersonPage,
});

function PersonPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { transactions, messages, contacts, addMessage } = useDemo();
  const { layout } = useCustomize();
  const chat = layout.chat;
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [scratchOpen, setScratchOpen] = useState(false);
  const [viewH, setViewH] = useState(0);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const contact = findContact(contacts, id);

  const items = useMemo(() => {
    const txs = transactions
      .filter((t) => t.contactId === id)
      .map((t) => ({ kind: "tx", dateISO: t.dateISO, data: t }));
    const msgs = messages
      .filter((m) => m.contactId === id)
      .map((m) => ({ kind: "msg", dateISO: m.dateISO, data: m }));
    return [...txs, ...msgs].sort((a, b) => String(a.dateISO).localeCompare(String(b.dateISO)));
  }, [transactions, messages, id]);

  const latestOutgoingId = useMemo(() => {
    const outgoing = items.filter((item) => item.kind === "tx" && item.data.direction === "out");
    return outgoing.length ? outgoing[outgoing.length - 1].data.id : null;
  }, [items]);

  const scrollToEnd = () => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  };

  useEffect(() => {
    scrollToEnd();
  }, [items.length]);

  // Keep the bar right above the on-screen keyboard.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const onResize = () => setViewH(Math.round(vv.height));
    onResize();
    vv.addEventListener("resize", onResize);
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  const send = () => {
    if (!draft.trim()) return;
    addMessage(id, draft);
    setDraft("");
    setTimeout(scrollToEnd, 40);
  };

  const openPay = (amount) => {
    if (amount) navigate({ to: "/pay/$contactId", params: { contactId: id }, search: { amount } });
    else navigate({ to: "/pay/$contactId", params: { contactId: id } });
  };

  return (
    <div
      className="anim-slide flex flex-col overflow-hidden"
      style={{ height: viewH || "100dvh", backgroundColor: chat.bg || "#FFFFFF" }}
    >
      <header
        className="flex shrink-0 items-center gap-2 bg-[#F1F4FB] px-2 py-2"
        style={{ borderBottomLeftRadius: chat.appBarRadius, borderBottomRightRadius: chat.appBarRadius }}
      >
        <BackButton />
        <Avatar
  contact={contact}
  size={chat.headerAvatar ?? 44}
  letterSize={Math.round((chat.headerAvatar ?? 44) * 0.43)}
  className="shrink-0 border border-[#DADCE0]"
/>

        <p
  className="truncate leading-tight text-[#1F1F1F]"
  style={{ fontSize: chat.headerNameSize ?? 18 }}
>
  {contact.name}
</p>

        <p
  className="truncate text-[#5F6368]"
  style={{ fontSize: chat.headerPhoneSize ?? 13 }}
>
  {contact.phone}
</p>
        <div className="min-w-0 flex-1 pl-1">
          <p className="truncate text-[22px] leading-tight text-[#1F1F1F]">{contact.name}</p>
          <p className="truncate text-[16px] text-[#5F6368]">{contact.phone}</p>
        </div>
        <button
          type="button"
          aria-label="Call"
          onClick={() => demoToast()}
          className="press grid h-11 w-9 place-items-center rounded-full"
        >
          <Phone size={22} className="text-[#1F1F1F]" />
        </button>
        <button
          type="button"
          aria-label="More options"
          onClick={() => demoToast()}
          className="press grid h-11 w-8 place-items-center rounded-full"
        >
          <MoreVertical size={22} className="text-[#1F1F1F]" />
        </button>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 pb-6 pt-2">
        {items.length === 0 ? (
          <p className="mt-10 text-center text-[15px] text-[#5F6368]">
            No payments with {contact.name.split(" ")[0]} yet.
          </p>
        ) : null}

        {items.map((item, index) => {
          const previous = items[index - 1];
          const showSeparator =
            !previous ||
            parseISO(previous.dateISO).day !== parseISO(item.dateISO).day ||
            parseISO(previous.dateISO).m !== parseISO(item.dateISO).m;

          return (
            <div key={`${item.kind}-${item.data.id}`}>
              {showSeparator ? (
                <div
                  className="flex items-center gap-3 px-1 py-5 text-[#5F6368]"
                  style={{ fontSize: 16, fontFamily: fontStack(chat.textFont) }}
                >
                  <span className="h-px flex-1 bg-[#DADCE0]" />
                  <span className="shrink-0">{chatTimeLabel(item.dateISO)}</span>
                  <span className="h-px flex-1 bg-[#DADCE0]" />
                </div>
              ) : (
                <div style={{ height: chat.gap }} />
              )}

              {item.kind === "tx" ? (
                <>
                  <PaymentCard transaction={item.data} contact={contact} />
                  {item.data.id === latestOutgoingId ? (
                    <ScratchCardTeaser onOpen={() => setScratchOpen(true)} />
                  ) : null}
                </>
              ) : (
                <div
                  className="ml-auto rounded-[20px] rounded-br-[6px] bg-[#D3E3FD] px-4 py-2.5 text-[16px] text-[#1F1F1F]"
                  style={{ width: `${chat.width}%`, fontFamily: fontStack(chat.textFont) }}
                >
                  {item.data.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ChatComposer
        draft={draft}
        onDraft={setDraft}
        onSend={send}
        onPay={openPay}
        firstName={contact.name.split(" ")[0]}
        focused={focused}
        inputRef={inputRef}
        onFocus={() => {
          setFocused(true);
          setTimeout(scrollToEnd, 280);
        }}
        onBlur={() => {
          setFocused(false);
          inputRef.current?.blur();
        }}
      />

      <ScratchCard open={scratchOpen} onClose={() => setScratchOpen(false)} />
    </div>
  );
}
