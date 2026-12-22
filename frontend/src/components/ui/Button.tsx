import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "default" | "sm" | "lg";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-[#0B5D44] text-white border border-[#0B5D44] hover:bg-[#084734] hover:border-[#084734]",
  secondary:
    "bg-[#EDF5F2] text-[#0B5D44] border border-[#0B5D44]/25 hover:bg-[#DCEBE5]",
  outline:
    "bg-white text-[#17211E] border border-[#D1DBD7] hover:border-[#0B5D44] hover:text-[#0B5D44]",
  ghost:
    "bg-transparent text-[#17211E] border border-transparent hover:bg-[#EDF5F2] hover:text-[#0B5D44]",
  danger:
    "bg-[#991B1B] text-white border border-[#991B1B] hover:bg-[#7F1D1D]",
};

const SIZE_CLASSES: Record<Size, string> = {
  default: "min-h-[44px] px-5 py-2.5 text-sm sm:text-base",
  sm: "min-h-[36px] px-3.5 py-1.5 text-sm",
  lg: "min-h-[48px] px-6 py-3 text-base",
};

export function buttonClasses(
  variant: Variant = "primary",
  size: Size = "default",
  extra = "",
) {
  return [
    "inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B5D44] disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    extra,
  ].join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({
  variant = "primary",
  size = "default",
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses(variant, size, className)}
      {...props}
    />
  );
}
