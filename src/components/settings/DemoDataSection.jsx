import { useState } from "react";
import { DatabaseBackup } from "lucide-react";
import SettingsRow from "./SettingsRow";
import ConfirmSheet from "./ConfirmSheet";
import { useDemo } from "@/lib/demo/store";
import { useCustomize } from "@/lib/demo/customize";
import { demoToast } from "@/lib/demo/toast";

export default function DemoDataSection() {
  const { reset } = useDemo();
  const { resetAll } = useCustomize();
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <section>
      <h2 className="mt-6 px-4 text-[13px] font-medium uppercase tracking-wide text-[#5F6368]"> data</h2>

      <div className="mt-1 px-4">
        <SettingsRow
          id="settings.resetData"
          icon={DatabaseBackup}
          title="Reset data"
          subtitle="Restore payments and clear all customizations"
          last
          onClick={() => setConfirmOpen(true)}
        />
      </div>

      <ConfirmSheet
        open={confirmOpen}
        title="Reset this ?"
        body="payments, chats and every icon or profile change will go back to their defaults. This cannot be undone."
        confirmLabel="Reset"
        onClose={() => setConfirmOpen(false)}
        onConfirm={() => {
          reset();
          resetAll();
          setConfirmOpen(false);
          demoToast("reset");
        }}
      />
    </section>
  );
}
