interface BrandLogoProps {
  hasLogoFile: boolean;
  size?: "sm" | "md";
}

export function BrandLogo({ hasLogoFile, size = "md" }: BrandLogoProps) {
  const dim = size === "sm" ? "h-9 w-9" : "h-11 w-11";

  return (
    <span
      className={`inline-flex ${dim} shrink-0 items-center justify-center overflow-hidden rounded-lg border border-[#171614]/25 bg-white p-1`}
    >
      {hasLogoFile ? (
        <img
          src="/images/logo.png"
          alt="ভ্রাতৃত্ব ফাউন্ডেশন লোগো"
          className="h-full w-full object-contain"
          style={{ mixBlendMode: "multiply" }}
        />
      ) : (
        <svg
          viewBox="0 0 40 40"
          className="h-full w-full text-[#0B6B46]"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="4"
            width="32"
            height="32"
            rx="6"
            stroke="currentColor"
            strokeWidth="2"
            fill="#EDF6F2"
          />
          <path
            d="M12 20h16M20 12v16M14.5 14.5l11 11M25.5 14.5l-11 11"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.35"
          />
          <circle cx="20" cy="20" r="6" fill="currentColor" />
          <path
            d="M17.5 20l1.8 1.8L23 18"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}
