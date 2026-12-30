import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from "react";

const base =
  "caps group relative inline-flex min-h-12 items-center justify-center gap-3 px-7 py-3 text-ink transition-[background-color,box-shadow,color] duration-500 disabled:cursor-wait disabled:opacity-60 " +
  "after:pointer-events-none after:absolute after:inset-[4px] after:border after:transition-[inset] after:duration-500 hover:after:inset-[7px]";

const variants = {
  gold: "bg-gold after:border-ivory/60 hover:bg-[color-mix(in_oklab,var(--color-gold)_82%,white)] hover:shadow-paper",
  line: "border border-gold-dark/70 after:border-gold/35 hover:bg-gold/15",
};

type Variant = { variant?: keyof typeof variants };

export function Button({ variant = "gold", className = "", type = "button", ...props }: Variant & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function LinkButton({ variant = "line", className = "", ...props }: Variant & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = props.href?.startsWith("http");
  return <a className={`${base} ${variants[variant]} ${className}`} {...(external && { target: "_blank", rel: "noreferrer" })} {...props} />;
}
