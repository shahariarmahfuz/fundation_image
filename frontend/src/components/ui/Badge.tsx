import type { ReactNode } from "react";

type BadgeVariant = "emerald" | "neutral" | "danger" | "solid";

const STYLES: Record<BadgeVariant, string> = {
  emerald: "bg-[#EDF6F2] text-[#0B6B46] border border-[#0B6B46]/25",
  neutral: "bg-[#F7F8F7] text-[#4B5550] border border-[#D5DBD7]",
  danger: "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]",
  solid: "bg-[#0B6B46] text-white border border-[#0B6B46]",
};

export function Badge({
  children,
  variant = "emerald",
  className = "",
}: {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded px-2.5 py-0.5 text-xs font-bold leading-snug ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
