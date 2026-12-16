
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
      .map((t) => ({
        kind: "tx",
        dateISO: t.dateISO,
        data: t,
      }));

    const msgs = messages
      .filter((m) => m.contactId === id)
      .map((m) => ({
        kind: "msg",
        dateISO: m.dateISO,
        data: m,
      }));

    return [...txs, ...msgs].sort((a, b) =>
      String(a.dateISO).localeCompare(String(b.dateISO))
    );
  }, [transactions, messages, id]);

  const latestOutgoingId = useMemo(() => {
    const outgoing = items.filter(
      (item) =>
        item.kind === "tx" &&
        item.data.direction === "out"
    );

    return outgoing.length
      ? outgoing[outgoing.length - 1].data.id
      : null;
  }, [items]);

  const scrollToEnd = () => {
    const node = scrollRef.current;

    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToEnd();
  }, [items.length]);

  // Adjust chat height when the mobile keyboard opens.
  useEffect(() => {
    const vv = window.visualViewport;

    if (!vv) return undefined;

    const onResize = () => {
      setViewH(Math.round(vv.height));
    };

    onResize();
    vv.addEventListener("resize", onResize);

    return () => {
      vv.removeEventListener("resize", onResize);
    };
  }, []);

  const send = () => {
    if (!draft.trim()) return;

    addMessage(id, draft);
    setDraft("");

    setTimeout(scrollToEnd, 40);
  };

  const openPay = (amount) => {
    if (amount) {
      navigate({
        to: "/pay/$contactId",
        params: { contactId: id },
        search: { amount },
      });
    } else {
      navigate({
        to: "/pay/$contactId",
        params: { contactId: id },
      });
    }
  };

  // Customizable contact header dimensions.
  const avatarSize = chat.headerAvatar ?? 44;
  const nameSize = chat.headerNameSize ?? 18;
  const phoneSize = chat.headerPhoneSize ?? 13;

  return (
    <div
      className="anim-slide flex flex-col overflow-hidden"
      style={{
        height: viewH || "100dvh",
        backgroundColor: chat.bg || "#FFFFFF",
      }}
    >
      {/* Compact contact header with sharp corners */}
      <header
        className="flex w-full shrink-0 items-center gap-2 rounded-none bg-[#F1F4FB] px-3 py-2"
        style={{ borderRadius: 0 }}
      >
        {/* Back arrow */}
        <BackButton />

        {/* Circular contact avatar */}
        <Avatar
          contact={contact}
          size={avatarSize}
          letterSize={Math.round(avatarSize * 0.43)}
          className="shrink-0 border border-[#DADCE0]"
        />

        {/* Contact name and phone number */}
        <div className="min-w-0 flex-1 pl-1">
          <p
            className="truncate leading-tight text-[#1F1F1F]"
            style={{ fontSize: nameSize }}
          >
            {contact.name}
          </p>

          <p
            className="mt-0.5 truncate leading-tight text-[#5F6368]"
            style={{ fontSize: phoneSize }}
          >
            {contact.phone}
          </p>
        </div>

        {/* Call button */}
        <button
          type="button"
          aria-label="Call"
          onClick={() => demoToast()}
          className="press grid h-10 w-9 shrink-0 place-items-center rounded-full"
        >
          <Phone
            size={21}
            className="text-[#1F1F1F]"
          />
        </button>

        {/* More options */}
        <button
          type="button"
          aria-label="More options"
          onClick={() => demoToast()}
          className="press grid h-10 w-8 shrink-0 place-items-center rounded-full"
        >
          <MoreVertical
            size={21}
            className="text-[#1F1F1F]"
          />
        </button>
      </header>

      {/* Chat messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pb-6 pt-2"
      >
        {items.length === 0 ? (
          <p className="mt-10 text-center text-[15px] text-[#5F6368]">
            No payments with {contact.name.split(" ")[0]} yet.
          </p>
        ) : null}

        {items.map((item, index) => {
          const previous = items[index - 1];

          const showSeparator =
            !previous ||
            parseISO(previous.dateISO).day !==
              parseISO(item.dateISO).day ||
            parseISO(previous.dateISO).m !==
              parseISO(item.dateISO).m;

          return (
            <div key={`${item.kind}-${item.data.id}`}>
              {showSeparator ? (
                <div
                  className="flex items-center gap-3 px-1 py-5 text-[#5F6368]"
                  style={{
                    fontSize: 16,
                    fontFamily: fontStack(chat.textFont),
                  }}
                >
                  <span className="h-px flex-1 bg-[#DADCE0]" />

                  <span className="shrink-0">
                    {chatTimeLabel(item.dateISO)}
                  </span>

                  <span className="h-px flex-1 bg-[#DADCE0]" />
                </div>
              ) : (
                <div style={{ height: chat.gap }} />
              )}

              {item.kind === "tx" ? (
                <>
                  <PaymentCard
                    transaction={item.data}
                    contact={contact}
                  />

                  {item.data.id === latestOutgoingId ? (
                    <ScratchCardTeaser
                      onOpen={() => setScratchOpen(true)}
                    />
                  ) : null}
                </>
              ) : (
                <div
                  className="ml-auto rounded-[20px] rounded-br-[6px] bg-[#D3E3FD] px-4 py-2.5 text-[16px] text-[#1F1F1F]"
                  style={{
                    width: `${chat.width}%`,
                    fontFamily: fontStack(chat.textFont),
                  }}
                >
                  {item.data.text}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Chat composer */}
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

      {/* Scratch card */}
      <ScratchCard
        open={scratchOpen}
        onClose={() => setScratchOpen(false)}
      />
    </div>
  );
}
