import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AccentText } from "./AccentText";

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1360px] px-5 sm:px-8 lg:px-10", className)}>{children}</div>;
}

/** Small uppercase label above a section heading, e.g. “About Adazot”. */
export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-sans text-[0.7rem] font-bold tracking-[0.24em] uppercase",
        tone === "dark" ? "text-sage-soft" : "text-sage-deep",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", tone === "dark" ? "bg-sage-soft" : "bg-sage-deep")} />
      {children}
    </p>
  );
}

/** Serif heading with an optional supporting paragraph to the right (stacks on mobile). */
export function SectionHeader({
  id,
  eyebrow,
  heading,
  body,
  tone = "light",
  className,
  children,
}: {
  id: string;
  eyebrow: string;
  heading: string;
  body?: string;
  tone?: "light" | "dark";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("grid gap-6 lg:grid-cols-12 lg:items-end lg:gap-10", className)}>
      <div className="lg:col-span-8" data-reveal>
        {eyebrow ? (
          <Eyebrow tone={tone}>
            {eyebrow}
          </Eyebrow>
        ) : null}
        <h2
          id={id}
          className={cn(
            "mt-6 font-serif text-[clamp(2.6rem,6.4vw,5.6rem)] leading-[0.95] tracking-[-0.015em]",
            tone === "dark" ? "text-cream" : "text-ink",
          )}
        >
          <AccentText text={heading} accentClassName={tone === "dark" ? "text-rose" : "text-plum"} />
        </h2>
      </div>
      {body || children ? (
        <div data-reveal style={{ "--reveal-delay": "140ms" } as React.CSSProperties} className="lg:col-span-4 lg:justify-self-end">
          {body ? (
            <p className={cn("max-w-[40ch] text-[1.02rem] leading-relaxed", tone === "dark" ? "text-muted-dark" : "text-muted")}>{body}</p>
          ) : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}
