import React from "react";
import Link from "next/link";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  href?: string;
  children: React.ReactNode;
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-[#102347] text-white hover:bg-[#0A1833] shadow-[var(--lk-shadow-cta)] hover:shadow-[0_14px_28px_-6px_rgba(16,35,71,0.36)]",
  secondary:
    "bg-white text-[#102347] border border-[#DCEBFA] hover:bg-[#F4FAFF] shadow-[var(--lk-shadow-soft)]",
  ghost:
    "bg-transparent text-[#102347] hover:bg-[#D8EDFF]/60",
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps["size"]>, string> = {
  md: "px-5 py-2.5 text-sm font-semibold min-h-[42px]",
  lg: "px-7 py-3.5 text-[15px] font-bold min-h-[48px]",
};

export function Button({
  variant = "primary",
  size = "md",
  href,
  className = "",
  children,
  ...props
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center gap-2 rounded-full transition-all duration-200 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#102347]/40 cursor-pointer select-none",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}
