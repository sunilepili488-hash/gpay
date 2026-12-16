
// Phone-width app column, centred on a light grey desktop backdrop.
export default function AppFrame({ children }) {
  return (
    <div
      className="notranslate min-h-[100dvh] w-full bg-[#F1F3F4]"
      translate="no"
    >
      <div className="relative mx-auto min-h-[100dvh] w-full max-w-[430px] min-w-[320px] overflow-x-clip bg-white">
        {children}
      </div>
    </div>
  );
}
