"use client";

import { useEffect, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

/** Cycles through words with a vertical slide. Static first word for reduced motion. */
export function WordTicker({ words, className }: { words: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || words.length < 2) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % words.length), 2200);
    return () => window.clearInterval(timer);
  }, [reduced, words.length]);

  return (
    <span className={className}>
      <span className="sr-only">{words.join(", ")}</span>
      <span aria-hidden="true" className="relative block h-[1.12em] overflow-hidden">
        {words.map((word, i) => (
          <span
            key={word}
            className="absolute inset-x-0 top-0 block whitespace-nowrap transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              transform: `translateY(${i === index ? 0 : i === (index - 1 + words.length) % words.length ? -110 : 110}%)`,
              opacity: i === index ? 1 : 0,
            }}
          >
            {word}
          </span>
        ))}
      </span>
    </span>
  );
}
