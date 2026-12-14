import Link from "next/link";
import type { ComponentProps } from "react";

export type ButtonVariant = "primary" | "light" | "outline" | "dark-outline";

const base =
  "inline-flex min-h-12 items-center justify-center gap-1.5 rounded-[5px] px-[17px] py-[10px] text-[12px] font-semibold leading-none transition-colors duration-[180ms] disabled:cursor-not-allowed disabled:bg-cream disabled:text-gray";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-ink text-white hover:bg-green",
  light: "bg-sand text-ink hover:bg-[#e4c7a3]",
  outline: "border border-line bg-paper text-ink hover:border-green",
  "dark-outline": "border border-white/25 text-white hover:border-sand hover:text-sand",
};

export function buttonClass(variant: ButtonVariant = "primary", className = "") {
  return `${base} ${variants[variant]} ${className}`;
}

type LinkProps = ComponentProps<typeof Link> & { variant?: ButtonVariant; arrow?: boolean };

export function ButtonLink({ variant = "primary", arrow = true, className = "", children, ...props }: LinkProps) {
  return (
    <Link className={buttonClass(variant, className)} {...props}>
      {children}
      {arrow && <span aria-hidden>↗</span>}
    </Link>
  );
}

type BtnProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({ variant = "primary", className = "", type = "button", ...props }: BtnProps) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
