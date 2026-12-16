import { useRef } from "react";
import { Camera, UserCircle } from "lucide-react";
import Avatar from "@/components/demo/Avatar";
import { useCustomize } from "@/lib/demo/customize";
import { fileToDataUrl } from "@/lib/demo/image";
import { demoToast } from "@/lib/demo/toast";

function Field({ label, value, maxLength, onChange }) {
  return (
    <div className="border-b border-[#F1F3F4] py-3 last:border-b-0">
      <p className="text-[13px] text-[#5F6368]">{label}</p>
      <input
        value={value}
        maxLength={maxLength}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1 w-full rounded-[12px] bg-[#F4F7FC] px-3 py-3 text-[16px] text-[#1F1F1F] outline-none focus:ring-2 focus:ring-[#0B57D0]/40"
      />
    </div>
  );
}

export default function ProfileSection() {
  const { profile, setProfile } = useCustomize();
  const fileRef = useRef(null);

  const pickPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const photo = await fileToDataUrl(file, 320);
      setProfile({ photo });
    } catch {
      demoToast("Could not use this photo");
    }
  };

  return (
    <section>
      <h2 className="mt-7 px-4 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">Profile</h2>

      <div className="mt-2 flex items-center gap-4 px-4">
        <Avatar contact={{ name: profile.name, color: "#3F51B5", photo: profile.photo }} size={64} />
        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="press flex items-center gap-2 rounded-full bg-[#E8F0FE] px-4 py-2 text-[14px] font-medium text-[#0B57D0]"
          >
            <Camera size={16} /> Change photo
          </button>
          {profile.photo ? (
            <button
              type="button"
              onClick={() => setProfile({ photo: "" })}
              className="press mt-1 flex items-center gap-2 text-[13px] text-[#5F6368]"
            >
              <UserCircle size={16} /> Use letter avatar
            </button>
          ) : null}
        </div>
      </div>

      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={pickPhoto} />

      <div className="mt-2 px-4">
        <Field label="Display name" value={profile.name} maxLength={28} onChange={(name) => setProfile({ name })} />
        <Field label="ID" value={profile.upiId} maxLength={34} onChange={(upiId) => setProfile({ upiId })} />
        <Field
          label="Phone number (fake)"
          value={profile.phone}
          maxLength={12}
          onChange={(phone) => setProfile({ phone })}
        />
      </div>
    </section>
  );
}
