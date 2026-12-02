/**
 * Two crossing “tapes” of words moving in opposite directions. Decorative
 * (the same words are listed for screen readers once). They stop while
 * hovered, and stay still for people who prefer reduced motion.
 */
export function Tapes({ items }: { items: string[] }) {
  if (!items.length) return null;
  const run = Array.from({ length: Math.ceil(10 / items.length) }, () => items).flat();

  return (
    <section aria-label="What we do" className="relative overflow-hidden pt-14 pb-16 sm:pt-20 sm:pb-24">
      <p className="sr-only">{items.join(", ")}</p>

      <div aria-hidden="true" className="relative">
        {/* Tape 1: charcoal, italic serif, moving left */}
        <div className="relative z-10 -mx-[6vw] -rotate-[3deg] bg-ink py-4 text-cream shadow-[0_24px_50px_-28px_rgba(28,28,26,0.7)] sm:py-6">
          <div className="animate-tape flex w-max" style={{ "--tape-duration": `${run.length * 4.5}s` } as React.CSSProperties}>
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

        {/* Tape 2: sage, bold caps, moving right, crossing under tape 1 */}
        <div className="relative -mx-[6vw] -mt-4 rotate-[2deg] bg-sage py-3 text-ink sm:-mt-6 sm:py-4">
          <div className="animate-tape-reverse flex w-max" style={{ "--tape-duration": `${run.length * 5.5}s` } as React.CSSProperties}>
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
    </section>
  );
}
