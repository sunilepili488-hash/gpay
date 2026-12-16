export default function SectionTitle({ children, action, className = "" }) {
  return (
    <div className={`flex items-center justify-between ${className}`}>
      <h2 className="text-[22px] font-normal leading-tight text-[#1F1F1F]">{children}</h2>
      {action}
    </div>
  );
}
