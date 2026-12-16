import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import SettingsRow from "./SettingsRow";
import ConfirmSheet from "./ConfirmSheet";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function DataSection() {
  const { resetAll, exportCustomization, importCustomization } = useCustomize();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef(null);

  const onImport = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importCustomization(text);
      demoToast(ok ? "Customization imported" : "That file is not a backup");
    } catch {
      demoToast("Could not read this file");
    }
  };

  return (
    <section>
      <h2 className="mt-6 px-4 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]">
        Backup
      </h2>

      <div className="mt-1 px-4">
        <SettingsRow
          id="settings.export"
          icon={Download}
          title="Export customization"
          subtitle="Download your icons, sizes, banners and profile as JSON"
          onClick={() => {
            exportCustomization();
            demoToast("Backup downloaded");
          }}
        />
        <SettingsRow
          id="settings.import"
          icon={Upload}
          title="Import customization"
          subtitle="Restore a JSON backup from this device"
          onClick={() => fileRef.current?.click()}
        />
        <SettingsRow
          id="settings.resetCustom"
          icon={RotateCcw}
          title="Reset all customizations"
          subtitle="Restores default icons, sizes, banners and profile"
          onClick={() => setConfirmReset(true)}
          last
        />

        <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={onImport} />
      </div>

      <ConfirmSheet
        open={confirmReset}
        title="Reset all customizations?"
        body="Icons, sizes, banners, labels and your profile photo go back to the defaults. payments stay as they are."
        confirmLabel="Reset"
        onClose={() => setConfirmReset(false)}
        onConfirm={() => {
          resetAll();
          setConfirmReset(false);
          demoToast("Customizations reset");
        }}
      />
    </section>
  );
}
