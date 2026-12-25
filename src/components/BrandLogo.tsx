interface BrandLogoProps {
  onClick?: () => void;
}

export function BrandLogo({ onClick }: BrandLogoProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD400] rounded-lg px-1 py-0.5 cursor-pointer"
      aria-label="Kembali ke Beranda CahayaCity"
    >
      <svg
        width="40"
        height="40"
        viewBox="0 0 44 44"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-150 group-hover:scale-105"
      >
        <rect x="2" y="2" width="40" height="40" rx="12" fill="#004F8C" stroke="#FFD400" strokeWidth="2.5" />
        <path d="M11 31V20L17 16V31H11Z" fill="#7CC4F5" />
        <path d="M19 31V11L25 8V31H19Z" fill="#FFD400" />
        <path d="M27 31V17L33 20V31H27Z" fill="#FFFFFF" />
        <circle cx="22" cy="14" r="2" fill="#004F8C" />
        <path d="M9 33H35" stroke="#FFD400" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
      <span className="text-[20px] font-extrabold tracking-tight text-white italic leading-none">
        Cahaya<span className="text-[#FFD400]">City</span>
      </span>
    </button>
  );
}
