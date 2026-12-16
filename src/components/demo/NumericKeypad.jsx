const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"];
const KEYS_DOT = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "back"];

export default function NumericKeypad({ onKey, onBackspace, dot = false }) {
  const keys = dot ? KEYS_DOT : KEYS;

  return (
    <div className="grid grid-cols-3 gap-y-1 px-4">
      {keys.map((key, index) => {
        if (!key) return <span key={`gap-${index}`} />;
        if (key === "back") {
          return (
            <button
              key="back"
              type="button"
              aria-label="Delete"
              onClick={onBackspace}
              className="press mx-auto grid h-14 w-14 place-items-center rounded-full text-[22px] text-[#1F1F1F] active:bg-[#F1F3F4]"
            >
              ⌫
            </button>
          );
        }
        return (
          <button
            key={key}
            type="button"
            aria-label={key}
            onClick={() => onKey(key)}
            className="press mx-auto grid h-14 w-14 place-items-center rounded-full text-[26px] text-[#1F1F1F] active:bg-[#F1F3F4]"
          >
            {key}
          </button>
        );
      })}
    </div>
  );
}
