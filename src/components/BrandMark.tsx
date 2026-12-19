export function BrandMark({ light = false }: { light?: boolean }) {
  const bg = light ? "#FFFFFF" : "#0F2942";
  const fg = light ? "#0F2942" : "#FFFFFF";
  const accent = "#0D7A6E";

  return (
    <span className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="28"
        height="28"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="28" height="28" rx="6" fill={bg} />
        <path
          d="M14 5.5L21 8.5V14.2C21 18.2 18 21.4 14 22.8C10 21.4 7 18.2 7 14.2V8.5L14 5.5Z"
          stroke={fg}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <circle cx="14" cy="13.8" r="2.7" fill={accent} />
      </svg>
      <span
        className={`text-[1.05rem] font-extrabold tracking-tight ${
          light ? "text-white" : "text-[#0F2942]"
        }`}
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        JEEVAN<span className={light ? "text-[#7AD4C9]" : "text-[#0D7A6E]"}>360</span>
      </span>
    </span>
  );
}
