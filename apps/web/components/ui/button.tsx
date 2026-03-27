"use client";

import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
  fullWidth?: boolean;
};

export function Button({
  className,
  variant = "primary",
  fullWidth = false,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center rounded-full px-5 py-3.5 text-sm font-semibold tracking-[-0.01em] transition duration-200",
        "disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" &&
          "bg-civic-ink text-white shadow-[0_12px_28px_rgba(16,35,52,0.18)] hover:-translate-y-0.5 hover:bg-[#1a3850] hover:shadow-[0_16px_34px_rgba(16,35,52,0.22)]",
        variant === "secondary" &&
          "bg-white text-civic-ink ring-1 ring-civic-ink/10 shadow-[0_8px_20px_rgba(16,35,52,0.06)] hover:-translate-y-0.5 hover:bg-civic-sand",
        variant === "ghost" &&
          "bg-white/60 text-civic-ink ring-1 ring-civic-ink/10 backdrop-blur-sm hover:bg-white/82",
        fullWidth && "w-full",
        className,
      )}
      {...props}
    />
  );
}
