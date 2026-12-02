"use client";

import { useState } from "react";
import { Pause, Play } from "@/components/ui/Icons";
import { Container } from "@/components/ui/Section";
import { cn } from "@/lib/utils";

/**
 * Two crossing “tapes” of words moving in opposite directions. Decorative
 * (the same words are listed for screen readers once), pausable, and still
 * for people who prefer reduced motion.
 */
export function Tapes({ items, pauseLabel, playLabel }: { items: string[]; pauseLabel: string; playLabel: string }) {
  const [paused, setPaused] = useState(false);
  if (!items.length) return null;
  const run = Array.from({ length: Math.ceil(10 / items.length) }, () => items).flat();
  const state = paused ? "is-paused" : "";

  return (
    <section aria-label="What we do" className="relative overflow-hidden pt-14 pb-4 sm:pt-20 sm:pb-6">
      <p className="sr-only">{items.join(", ")}</p>

      <div aria-hidden="true" className="relative">
        {/* Tape 1 — charcoal, italic serif, moving left */}
        <div className="relative z-10 -mx-[6vw] -rotate-[3deg] bg-ink py-4 text-cream shadow-[0_24px_50px_-28px_rgba(28,28,26,0.7)] sm:py-6">
          <div className={cn("animate-tape flex w-max", state)} style={{ "--tape-duration": `${run.length * 4.5}s` } as React.CSSProperties}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {run.map((text, i) => (
                  <span key={`${copy}-${i}`} className="flex items-center">
                    <span className="px-5 font-serif text-[clamp(2.2rem,5.6vw,4.6rem)] leading-none whitespace-nowrap italic sm:px-8">{text}</span>
                    <svg viewBox="0 0 24 24" className="size-5 shrink-0 text-sage sm:size-7" fill="currentColor">
                      <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0Z" />
                    </svg>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Tape 2 — sage, bold caps, moving right, crossing under tape 1 */}
        <div className="relative -mx-[6vw] -mt-4 rotate-[2deg] bg-sage py-3 text-ink sm:-mt-6 sm:py-4">
          <div className={cn("animate-tape-reverse flex w-max", state)} style={{ "--tape-duration": `${run.length * 5.5}s` } as React.CSSProperties}>
            {[0, 1].map((copy) => (
              <div key={copy} className="flex shrink-0 items-center">
                {run.map((text, i) => (
                  <span key={`${copy}-${i}`} className="flex items-center">
                    <span className="px-5 text-[clamp(0.95rem,1.8vw,1.35rem)] font-extrabold tracking-[0.22em] whitespace-nowrap uppercase sm:px-8">{text}</span>
                    <span className="size-1.5 shrink-0 rounded-full bg-ink/70" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pause/play for the moving bands (WCAG 2.2.2). Hidden when the device
          asks for reduced motion, because nothing moves then. */}
      <Container className="relative mt-8 flex justify-end motion-reduce:hidden sm:mt-10">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="group inline-flex h-10 items-center gap-2.5 rounded-full border border-ink/15 bg-paper/80 py-1 pr-4 pl-1 text-[0.7rem] font-bold tracking-[0.14em] text-ink/75 uppercase shadow-[0_10px_24px_-16px_rgba(28,28,26,0.5)] backdrop-blur transition-[border-color,color,background-color] hover:border-ink/40 hover:bg-paper hover:text-ink"
        >
          <span
            aria-hidden="true"
            className="flex size-8 items-center justify-center rounded-full bg-ink text-cream transition-colors duration-300 group-hover:bg-sage-deep"
          >
            {paused ? <Play size={11} /> : <Pause size={11} />}
          </span>
          {paused ? playLabel || "Play" : pauseLabel || "Pause"}
        </button>
      </Container>
    </section>
  );
}
