export default function EditModeBar({ onDone, onReset }) {
  return (
    <div className="fixed left-1/2 top-0 z-[65] w-full max-w-[430px] -translate-x-1/2 bg-[#0B57D0] text-white">
      <div className="flex h-[56px] items-center gap-2 px-4">
        <p className="min-w-0 flex-1 truncate text-[15px] font-medium">Edit mode – tap any icon</p>
        <button
          type="button"
          onClick={onReset}
          className="press rounded-full border border-white/50 px-3 py-1.5 text-[13px] font-medium"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={onDone}
          className="press rounded-full bg-white px-4 py-1.5 text-[13px] font-semibold text-[#0B57D0]"
        >
          Done
        </button>
      </div>
      <div className="h-[env(safe-area-inset-top)]" />
    </div>
  );
}
