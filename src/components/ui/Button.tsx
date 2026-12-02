import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "dark" | "olive" | "gold" | "light" | "outline" | "outline-light";

const VARIANTS: Record<ButtonVariant, string> = {
  dark: "bg-ink text-cream hover:bg-olive",
  olive: "bg-olive text-cream hover:bg-olive-deep",
  gold: "bg-gold text-ink hover:bg-gold-soft",
  light: "bg-cream text-ink hover:bg-white",
  outline: "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-cream",
  "outline-light": "border border-cream/25 text-cream hover:border-cream hover:bg-cream hover:text-ink",
};

export function buttonClasses(variant: ButtonVariant = "dark", size: "md" | "lg" = "md", className?: string) {
  return cn(
    "group/btn inline-flex items-center justify-center gap-2.5 rounded-full font-sans font-semibold whitespace-nowrap",
    "transition-[background-color,color,border-color,transform] duration-300 ease-out active:scale-[0.98]",
    size === "lg" ? "h-14 px-7 text-[0.95rem]" : "h-12 px-6 text-sm",
    VARIANTS[variant],
    className,
  );
}

/** Icon that nudges on hover; place inside a button. */
export function ButtonIcon({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex transition-transform duration-300 ease-out group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5">
      {children}
    </span>
  );
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { variant?: ButtonVariant; size?: "md" | "lg" };

export function ButtonLink({ variant, size, className, children, ...props }: LinkProps) {
  return (
    <a className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </a>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: "md" | "lg" };

export function Button({ variant, size, className, children, type = "button", ...props }: BtnProps) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  );
}
