import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-lg border border-[#D5DBD7] bg-white ${className}`}
    >
      {children}
    </div>
  );
}
