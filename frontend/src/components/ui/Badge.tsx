import type { ReactNode } from "react";

type BadgeVariant = "emerald" | "neutral" | "danger" | "solid";

const STYLES: Record<BadgeVariant, string> = {
  emerald: "bg-[#EDF5F2] text-[#0B5D44] border border-[#0B5D44]/20",
  neutral: "bg-[#F8FAF9] text-[#4E5D58] border border-[#D1DBD7]",
  danger: "bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]",
  solid: "bg-[#0B5D44] text-white border border-[#0B5D44]",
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
      className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-xs font-bold leading-snug ${STYLES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
