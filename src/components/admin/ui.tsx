import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function inputClass(invalid = false) {
  return cn(
    "w-full rounded-xl border bg-white px-3.5 py-2.5 text-[0.95rem] text-ink transition-colors placeholder:text-[#8a8577]",
    "hover:border-ink/30 focus:border-ink focus:outline-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plum/25",
    invalid ? "border-plum" : "border-ink/15",
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-[2rem] leading-tight font-bold tracking-[-0.03em]">{title}</h1>
        {description ? <p className="mt-1.5 max-w-[62ch] text-[0.95rem] text-muted">{description}</p> : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-2xl border border-line bg-white", className)}>{children}</div>;
}

const BADGE_TONES = {
  neutral: "bg-ink/[0.06] text-ink/75",
  new: "bg-plum text-cream",
  success: "bg-olive/10 text-olive",
  warn: "bg-gold/20 text-[#6b5320]",
} as const;

export function Badge({ tone = "neutral", children }: { tone?: keyof typeof BADGE_TONES; children: ReactNode }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[0.62rem] font-semibold tracking-[0.12em] uppercase", BADGE_TONES[tone])}>
      {children}
    </span>
  );
}

export function smallButton(variant: "solid" | "ghost" | "danger" = "ghost") {
  return cn(
    "inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-[0.82rem] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
    variant === "solid" && "bg-ink text-cream hover:bg-olive",
    variant === "ghost" && "border border-ink/15 bg-white text-ink hover:border-ink/40",
    variant === "danger" && "border border-plum/30 bg-white text-plum hover:bg-plum hover:text-cream",
  );
}

/**
 * Always shown in Indian time: the server (often UTC when hosted) and the
 * browser must print the same text, or React reports a hydration mismatch.
 */
export function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso));
}
