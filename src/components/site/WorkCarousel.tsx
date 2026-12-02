"use client";

import { useEffect, useRef, useState, type FocusEvent } from "react";
import { MediaFrame } from "@/components/media/MediaFrame";
import { ChevronLeft, ChevronRight, Pause, Play } from "@/components/ui/Icons";
import type { MediaRef } from "@/lib/content/types";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { openLightbox, type LightboxItem } from "./MediaLightbox";

const arrowClass =
  "absolute top-1/2 z-20 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-cream/90 text-ink shadow-lg backdrop-blur transition-[opacity,background-color] duration-300 hover:bg-cream focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100 [@media(hover:none)]:opacity-100";

/** Scrolls the track to a frame, wrapping past either end. */
function showFrame(track: HTMLDivElement | null, frame: number, count: number, smooth: boolean) {
  if (!track) return;
  const target = ((frame % count) + count) % count;
  track.scrollTo({ left: target * track.clientWidth, behavior: smooth ? "smooth" : "auto" });
}

/**
 * Frames of one post inside a portfolio card. Plays on its own (every
 * `interval` ms, looping) and can be swiped, or stepped with the arrows at
 * any time. Autoplay waits while the card is off screen, hovered, focused
 * by keyboard or touched, can be paused with the counter button (WCAG 2.2.2)
 * and is off for people who prefer reduced motion. Tapping a frame opens the
 * full-screen gallery on that frame.
 */
export function WorkCarousel({
  slides,
  title,
  lightbox,
  sizes,
  interval = 4000,
}: {
  slides: MediaRef[];
  title: string;
  lightbox: LightboxItem;
  sizes: string;
  interval?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [touching, setTouching] = useState(false);
  const [visible, setVisible] = useState(false);
  const reducedMotion = usePrefersReducedMotion();
  const count = slides.length;

  const autoplay = !reducedMotion && count > 1;
  const running = autoplay && !paused && !hovered && !focused && !touching && visible;

  // Only count down while the card is actually on screen.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.5 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Each frame change (automatic or manual) restarts the countdown.
  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) showFrame(track.current, index + 1, count, true);
    }, interval);
    return () => window.clearTimeout(timer);
  }, [running, index, count, interval]);

  const onScroll = () => {
    const el = track.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const go = (frame: number) => showFrame(track.current, frame, count, !reducedMotion);

  const onFocus = (event: FocusEvent) => {
    // Hold for keyboard focus only; a mouse or tap on an arrow shouldn't stop autoplay.
    if ((event.target as HTMLElement).matches(":focus-visible")) setFocused(true);
  };
  const onBlur = (event: FocusEvent) => {
    if (!root.current?.contains(event.relatedTarget as Node | null)) setFocused(false);
  };

  return (
    <div
      ref={root}
      className="absolute inset-0"
      role="group"
      aria-roledescription="carousel"
      aria-label={title}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div
        ref={track}
        onScroll={onScroll}
        onTouchStart={() => setTouching(true)}
        onTouchEnd={() => setTouching(false)}
        onTouchCancel={() => setTouching(false)}
        className="no-scrollbar flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
      >
        {slides.map((media, i) => (
          <div
            key={`${media.src}-${i}`}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
            className="relative h-full w-full shrink-0 snap-start snap-always overflow-hidden"
          >
            <MediaFrame
              media={media}
              fallback="feed"
              sizes={sizes}
              imageClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              controlsClassName="top-auto bottom-12 right-4"
            />
            <button
              type="button"
              onClick={() => openLightbox({ ...lightbox, start: i })}
              className="absolute inset-0 z-10 focus-visible:-outline-offset-4"
              aria-label={`Open ${title}, frame ${i + 1} of ${count}`}
            />
          </div>
        ))}
      </div>

      {/* Frame counter, doubling as the slideshow pause/play button. */}
      {autoplay ? (
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? `Play slideshow: ${title}` : `Pause slideshow: ${title}`}
          className="absolute top-4 right-4 z-20 inline-flex h-8 items-center gap-1.5 rounded-full bg-ink/65 px-3 text-[0.66rem] font-bold tracking-[0.1em] text-cream tabular-nums backdrop-blur transition-colors hover:bg-ink/85"
        >
          {paused ? <Play size={10} /> : <Pause size={10} />}
          <span aria-hidden="true">
            {index + 1}/{count}
          </span>
        </button>
      ) : (
        <span className="pointer-events-none absolute top-4 right-4 z-20 inline-flex h-8 items-center rounded-full bg-ink/65 px-3 text-[0.66rem] font-bold tracking-[0.1em] text-cream tabular-nums backdrop-blur">
          {index + 1}/{count}
        </span>
      )}

      <button type="button" onClick={() => go(index - 1)} aria-label={`Previous frame of ${title}`} className={cn(arrowClass, "left-3")}>
        <ChevronLeft size={18} />
      </button>
      <button type="button" onClick={() => go(index + 1)} aria-label={`Next frame of ${title}`} className={cn(arrowClass, "right-3")}>
        <ChevronRight size={18} />
      </button>

      {/* Dots; the current one fills up while autoplay counts down. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center gap-1.5">
        {slides.map((_, i) => (
          <span
            key={i}
            className={cn("relative h-1.5 overflow-hidden rounded-full transition-all duration-300", i === index ? "w-6 bg-cream/45" : "w-1.5 bg-cream/45")}
          >
            {i === index ? (
              <span
                key={`${index}-${running}`}
                className="absolute inset-0 origin-left rounded-full bg-cream"
                style={running ? { animation: `progress ${interval}ms linear forwards` } : undefined}
              />
            ) : null}
          </span>
        ))}
      </div>
    </div>
  );
}
