import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, Trash2 } from "lucide-react";
import BackButton from "@/components/demo/BackButton";
import Avatar from "@/components/demo/Avatar";
import PersonForm from "@/components/settings/PersonForm";
import { useDemo } from "@/lib/demo/store";

export const Route = createFileRoute("/settings_/people")({
  validateSearch: (search) => ({
    edit: typeof search?.edit === "string" ? search.edit : undefined,
  }),
  head: () => ({ meta: [{ title: "Pay – Send money people" }] }),
  component: PeoplePage,
});

function slugId(name) {
  const base = String(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `c-${base || "person"}-${Date.now().toString(36)}`;
}

function PeoplePage() {
  const { edit } = Route.useSearch();
  const { contacts, addContact, updateContact, deleteContact } = useDemo();
  const [openId, setOpenId] = useState(edit || "");
  const [creating, setCreating] = useState(false);

  // Opening this page from Edit mode with ?edit=<id> selects that person.
  useEffect(() => {
    if (edit) {
      setCreating(false);
      setOpenId(edit);
    }
  }, [edit]);

  const editing = creating ? null : contacts.find((contact) => contact.id === openId) || null;
  const formOpen = creating || Boolean(editing);

  const close = () => {
    setCreating(false);
    setOpenId("");
  };

  return (
    <div className="anim-slide min-h-[100dvh] bg-white pb-16">
      <div className="flex items-center gap-2 px-2 pt-2">
        <BackButton fallback="/settings" />
        <h1 className="text-[24px] leading-tight text-[#1F1F1F]">Send money people</h1>
      </div>
      <p className="mt-1 px-4 text-[14px] leading-snug text-[#5F6368]">
        Rename a circle, change its letter or colour. Names update on Home, chat, History and receipts.
      </p>

      {formOpen ? (
        <PersonForm
          key={editing?.id || "new"}
          contact={editing}
          onClose={close}
          onSave={(patch) => {
            if (editing) {
              updateContact(editing.id, patch);
            } else {
              const id = slugId(patch.name);
              addContact({ id, ...patch });
              setCreating(false);
              setOpenId(id);
            }
          }}
          onDelete={
            editing
              ? () => {
                  deleteContact(editing.id);
                  close();
                }
              : null
          }
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setCreating(true);
            setOpenId("");
          }}
          className="press mx-4 mt-4 flex h-11 w-[calc(100%-32px)] items-center justify-center gap-2 rounded-[14px] bg-[#0B57D0] text-[15px] font-medium text-white"
        >
          <Plus size={18} /> Add person
        </button>
      )}

      <div className="mt-2 px-4">
        {contacts.map((contact) => (
          <button
            key={contact.id}
            type="button"
            onClick={() => {
              setCreating(false);
              setOpenId(contact.id);
            }}
            className={`press flex w-full items-center gap-3 border-b border-[#F1F3F4] py-3 text-left ${
              contact.id === openId ? "bg-[#F4F7FC]" : ""
            }`}
          >
            <Avatar contact={contact} size={44} letterSize={18} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[16px] text-[#1F1F1F]">{contact.name}</span>
              <span className="block truncate text-[13px] text-[#5F6368]">
                {contact.initial ? `Letter ${contact.initial} ·` : ""}
                {contact.phone}
              </span>
            </span>
            <span
              className="h-5 w-5 shrink-0 rounded-full border border-[#DADCE0]"
              style={{ backgroundColor: contact.color || "#5F6368" }}
            />
          </button>
        ))}
      </div>

      <p className="mt-8 flex items-center justify-center gap-1.5 px-4 text-center text-[12px] font-medium text-[#5F6368]">
        <Trash2 size={12} /> Deleting a person keeps their past  receipts.
      </p>
    </div>
  );
}
