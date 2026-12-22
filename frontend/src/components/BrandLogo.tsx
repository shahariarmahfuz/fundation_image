interface BrandLogoProps {
  hasLogoFile?: boolean;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ hasLogoFile = true, size = "md" }: BrandLogoProps) {
  const dim =
    size === "sm" ? "h-9 w-9" : size === "lg" ? "h-12 w-12" : "h-11 w-11";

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
      className={`${dim} shrink-0 text-[#0B5D44]`}
      fill="none"
      aria-hidden="true"
    >
      <circle cx="20" cy="20" r="16" fill="#EDF5F2" />
      <path
        d="M12 20h16M20 12v16M14.5 14.5l11 11M25.5 14.5l-11 11"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="20" cy="20" r="5" fill="currentColor" />
    </svg>
  );
}
