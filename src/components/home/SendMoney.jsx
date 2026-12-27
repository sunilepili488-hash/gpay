import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import SectionTitle from "@/components/demo/SectionTitle";
import { useDemo, findContact } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { HOME_PEOPLE, HOME_PEOPLE_MORE } from "@/lib/demo/data";

export default function SendMoney() {
  const { contacts } = useDemo();
  const { layout, editMode } = useCustomize();
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(false);

  const people = expanded ? [...HOME_PEOPLE, ...HOME_PEOPLE_MORE] : HOME_PEOPLE;
  const { circle, letter, label } = layout.sendMoney;

  // The circle never grows past its grid column, so nothing overflows at 360px.
  const fluid = { width: circle, height: "auto", aspectRatio: "1 / 1", maxWidth: "100%" };
  const labelStyle = {
    fontSize: label,
    width: circle,
    maxWidth: "100%",
    overflowWrap: "anywhere",
  };
  const rowGap = Math.max(8, label - 3);

  return (
    <section className="mt-6 px-4">
      <SectionTitle>Send money</SectionTitle>

      <div className="mt-4 grid grid-cols-4 gap-x-2" style={{ rowGap }}>
        {people.map((id) => {
          const contact = findContact(contacts, id);
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                if (editMode) navigate({ to: "/settings/people", search: { edit: id } });
                else navigate({ to: "/person/$id", params: { id } });
              }}
              className="press flex min-w-0 flex-col items-center gap-2"
            >
              <Avatar
                contact={contact}
                size={circle}
                letterSize={letter}
                style={fluid}
                className="border-2 border-[#C4C7C5]"
              />
              <span
                className="clamp-2 break-words text-center leading-tight text-[#1F1F1F]"
                style={labelStyle}
              >
                {contact.name}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="press flex min-w-0 flex-col items-center gap-2"
          aria-expanded={expanded}
        >
          <span
            className="grid place-items-center rounded-full border-2 border-[#C4C7C5]"
            style={fluid}
          >
            {expanded ? (
              <ChevronUp size={Math.round(circle * 0.36)} className="text-[#0B57D0]" />
            ) : (
              <ChevronDown size={Math.round(circle * 0.36)} className="text-[#0B57D0]" />
            )}
          </span>
          <span
            className="text-center leading-tight text-[#1F1F1F]"
            style={labelStyle}
          >
            More
          </span>
        </button>
      </div>
    </section>
  );
}
