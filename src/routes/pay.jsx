import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Contact, MoreVertical, PlusCircle, Users } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import Avatar from "@/components/demo/Avatar";
import { useDemo, findContact } from "@/lib/demo/store";
import { RECENT_PEOPLE } from "@/lib/demo/data";
import { demoToast } from "@/lib/demo/toast";

export const Route = createFileRoute("/pay")({
  head: () => ({ meta: [{ title: "Pay – Pay anyone" }] }),
  component: PayAnyonePage,
});

const SUBTITLE = "Mobile recharge";

function PayAnyonePage() {
  const navigate = useNavigate();
  const { contacts, addContact } = useDemo();
  const [query, setQuery] = useState("");
  const [numeric, setNumeric] = useState(false);

  const people = useMemo(
    () =>
      contacts
        .filter((c) => !RECENT_PEOPLE.includes(c.id))
        .filter((c) => c.name.toLowerCase() !== "user")
        .sort((a, b) => a.name.localeCompare(b.name)),
    [contacts]
  );

  const q = query.trim().toLowerCase();
  const filtered = q ? people.filter((c) => c.name.toLowerCase().includes(q)) : people;
  const typedValue = query.trim();
  const showTypedRow = typedValue.length > 0 && filtered.length === 0;

  const openTempPerson = () => {
    const id = `tmp-${typedValue.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || Date.now()}`;
    addContact({ id, name: typedValue, phone: "contact", color: "#5F6368" });
    navigate({ to: "/person/$id", params: { id } });
  };

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-8">
      <div className="flex items-center justify-between px-2 pt-2">
        <BackButton />
        <button
          type="button"
          aria-label="More options"
          onClick={() => demoToast()}
          className="press grid h-11 w-11 place-items-center rounded-full"
        >
          <MoreVertical size={22} className="text-[#1F1F1F]" />
        </button>
      </div>

      <div className="px-4">
        <h1 className="text-[32px] leading-tight text-[#1F1F1F]">Pay anyone</h1>
        <p className="mt-1 text-[14px] leading-snug text-[#5F6368]">
          Pay any <span className="italic">UPI</span>-style app using name, number or  ID
        </p>

        <div className="mt-4 flex items-center gap-2">
          <div className="flex h-[52px] flex-1 items-center rounded-[12px] border border-[#C4C7C5] px-3 focus-within:border-[#0B57D0]">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              inputMode={numeric ? "numeric" : "text"}
              placeholder="Enter ID or number"
              aria-label="Enter ID or number"
              className="min-w-0 flex-1 bg-transparent text-[16px] text-[#1F1F1F] outline-none placeholder:text-[#5F6368]"
            />
            <span className="mx-2 h-6 w-px bg-[#DADCE0]" />
            <button
              type="button"
              onClick={() => setNumeric((v) => !v)}
              aria-pressed={numeric}
              className={`press text-[16px] font-medium ${numeric ? "text-[#0B57D0]" : "text-[#5F6368]"}`}
            >
              123
            </button>
          </div>
          <button
            type="button"
            aria-label="Pick from contacts"
            onClick={() => demoToast()}
            className="press grid h-11 w-11 place-items-center rounded-full"
          >
            <Contact size={24} className="text-[#0B57D0]" />
          </button>
        </div>
      </div>

      {!q ? (
        <section className="mt-6 px-4">
          <h2 className="text-[18px] text-[#1F1F1F]">Recent</h2>
          <div className="mt-2">
            {RECENT_PEOPLE.map((id) => {
              const contact = findContact(contacts, id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate({ to: "/person/$id", params: { id } })}
                  className="press flex w-full items-center gap-3 py-3 text-left"
                >
                  <Avatar contact={contact} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] text-[#1F1F1F]">{contact.name}</span>
                    <span className="block text-[13px] text-[#5F6368]">{SUBTITLE}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      <section className="mt-5 px-4">
        <h2 className="text-[18px] text-[#1F1F1F]">All people</h2>

        <div className="mt-2">
          <Row
            icon={PlusCircle}
            title="Self transfer"
            subtitle="Transfer money between your accounts"
            onClick={() => demoToast()}
          />
          <Row
            icon={Users}
            title="Split expense"
            subtitle="Share expenses with a group"
            onClick={() => demoToast()}
          />

          {showTypedRow ? (
            <button
              type="button"
              onClick={openTempPerson}
              className="press flex w-full items-center gap-3 py-3 text-left"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E8F0FE]">
                <PlusCircle size={22} className="text-[#0B57D0]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] text-[#1F1F1F]">Pay {typedValue}</span>
                <span className="block text-[13px] text-[#5F6368]">New  contact</span>
              </span>
            </button>
          ) : null}

          {filtered.map((contact) => (
            <button
              key={contact.id}
              type="button"
              onClick={() => navigate({ to: "/person/$id", params: { id: contact.id } })}
              className="press flex w-full items-center gap-3 py-3 text-left"
            >
              <Avatar contact={contact} size={44} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[16px] text-[#1F1F1F]">{contact.name}</span>
                <span className="block text-[13px] text-[#5F6368]">{SUBTITLE}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function Row({ icon: Icon, title, subtitle, onClick }) {
  return (
    <button type="button" onClick={onClick} className="press flex w-full items-center gap-3 py-3 text-left">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#E8F0FE]">
        <Icon size={22} className="text-[#0B57D0]" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] text-[#1F1F1F]">{title}</span>
        <span className="block text-[13px] text-[#5F6368]">{subtitle}</span>
      </span>
    </button>
  );
}
