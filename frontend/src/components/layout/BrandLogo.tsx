interface BrandLogoProps {
  hasLogoFile: boolean;
  size?: "sm" | "md";
}

export function BrandLogo({ hasLogoFile, size = "md" }: BrandLogoProps) {
  const dim = size === "sm" ? "h-9 w-9" : "h-11 w-11";

  if (hasLogoFile) {
    return (
      <img
        src="/images/logo.png"
        alt="ভ্রাতৃত্ব ফাউন্ডেশন লোগো"
        className={`${dim} shrink-0 object-contain`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className={`${dim} shrink-0 text-[#0B6B46]`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16" fill="#EDF6F2" />
      <circle cx="20" cy="20" r="6" fill="currentColor" />
      <path
        d="M17.5 20l1.8 1.8L23 18"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
