export default function ConfirmSheet({ open, title, body, confirmLabel = "Confirm", onConfirm, onClose }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center">
      <button type="button" aria-label="Close" onClick={onClose} className="absolute inset-0 bg-black/30" />

      <div className="relative w-full max-w-[430px] rounded-t-[26px] bg-white px-6 pb-[calc(20px+env(safe-area-inset-bottom))] pt-5">
        <p className="text-[20px] leading-tight text-[#1F1F1F]">{title}</p>
        {body ? <p className="mt-2 text-[15px] leading-snug text-[#5F6368]">{body}</p> : null}

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="press h-12 flex-1 rounded-full border border-[#C4C7C5] text-[16px] font-medium text-[#1F1F1F]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="press h-12 flex-1 rounded-full bg-[#0B57D0] text-[16px] font-medium text-white"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
