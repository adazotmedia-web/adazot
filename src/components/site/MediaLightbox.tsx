"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Close } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

export interface LightboxSlide {
  kind: "video" | "image";
  src: string;
  poster?: string;
  alt?: string;
}

export interface LightboxItem extends LightboxSlide {
  title: string;
  meta?: string;
  summary?: string;
  /** Several frames of one post (a carousel). Without it the item itself is the only slide. */
  slides?: LightboxSlide[];
  /** Slide to open on. */
  start?: number;
}

const EVENT = "adazot:lightbox";

/** Open the lightbox from any client component. */
export function openLightbox(item: LightboxItem) {
  window.dispatchEvent(new CustomEvent<LightboxItem>(EVENT, { detail: item }));
}

/**
 * One modal viewer for the whole page. Triggers are either `openLightbox()`
 * or any element with `data-lightbox='{"kind":…}'` (server components use
 * the attribute). Uses the native <dialog>: focus is trapped, Esc closes,
 * and focus returns to the button that opened it. Carousels can be browsed
 * with the arrow buttons, the keyboard arrows or a swipe.
 */
export function MediaLightbox({ ctaLabel }: { ctaLabel: string }) {
  const [item, setItem] = useState<LightboxItem | null>(null);
  const [index, setIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
  const swipeStart = useRef<number | null>(null);

  const slides: LightboxSlide[] = item ? (item.slides?.length ? item.slides : [item]) : [];
  const count = slides.length;
  const gallery = count > 1;
  // Reels keep their tall frame; posts and carousels use the 4:5 feed frame.
  const reel = slides.length > 0 && slides.every((s) => s.kind === "video") && !gallery;

  useEffect(() => {
    const show = (next: LightboxItem) => {
      setItem(next);
      setIndex(Math.min(Math.max(next.start ?? 0, 0), Math.max((next.slides?.length ?? 1) - 1, 0)));
    };
    const onOpen = (event: Event) => show((event as CustomEvent<LightboxItem>).detail);
    const onClick = (event: MouseEvent) => {
      const trigger = (event.target as Element | null)?.closest<HTMLElement>("[data-lightbox]");
      if (!trigger?.dataset.lightbox) return;
      try {
        show(JSON.parse(trigger.dataset.lightbox) as LightboxItem);
        event.preventDefault();
      } catch {
        /* ignore malformed triggers */
      }
    };
    window.addEventListener(EVENT, onOpen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(EVENT, onOpen);
      document.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (item && dialog && !dialog.open) dialog.showModal();
  }, [item]);

  // Only the visible slide's video plays.
  useEffect(() => {
    videoRefs.current.forEach((video, i) => {
      if (!video) return;
      if (i === index) video.play().catch(() => undefined);
      else video.pause();
    });
  }, [index, item]);

  const close = () => dialogRef.current?.close();
  const go = (next: number) => setIndex(Math.min(Math.max(next, 0), count - 1));

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (!gallery || (event.target as HTMLElement).tagName === "VIDEO") return;
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else return;
    event.preventDefault();
  };

  const onPointerDown = (event: PointerEvent) => {
    if (gallery && event.pointerType !== "mouse") swipeStart.current = event.clientX;
  };
  const onPointerUp = (event: PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = event.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="lightbox-title"
      onClose={() => {
        videoRefs.current.forEach((video) => video?.pause());
        setItem(null);
      }}
      onClick={(event) => {
        // Clicking the dimmed backdrop (the dialog element itself) closes it.
        if (event.target === dialogRef.current) close();
      }}
      onKeyDown={onKeyDown}
      data-theme="dark"
      className="m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto bg-ink/95 p-0 text-cream backdrop:bg-ink/80 backdrop:backdrop-blur-md open:flex"
    >
      {/* Auto margins centre the content but, unlike justify-center, never push
          its top out of reach when it is taller than the screen. */}
      {item ? (
        <div className="relative m-auto flex w-full max-w-[1200px] flex-col items-center gap-8 px-5 py-16 lg:flex-row lg:justify-center lg:gap-14 lg:px-10">
          <button
            type="button"
            onClick={close}
            className="fixed top-4 right-4 z-10 flex size-12 items-center justify-center rounded-full border border-cream/25 bg-ink/60 backdrop-blur transition-colors hover:bg-cream hover:text-ink"
            aria-label="Close"
            autoFocus
          >
            <Close size={20} />
          </button>

          <div className="animate-stage relative shrink-0">
            <div
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
              onPointerCancel={() => (swipeStart.current = null)}
              className={cn("relative touch-pan-y overflow-hidden rounded-[26px] bg-ink-3 shadow-2xl", reel ? "aspect-[9/16]" : "aspect-[4/5]")}
              // Sized by width so the frame keeps its shape on narrow screens too.
              style={{ width: reel ? "min(100vw - 2.5rem, 74svh * 9 / 16, 439px)" : "min(100vw - 2.5rem, 70svh * 4 / 5, 608px)" }}
            >
              <div
                className="flex h-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                style={{ transform: `translateX(-${index * 100}%)` }}
              >
                {slides.map((slide, i) => (
                  <div
                    key={`${slide.src}-${i}`}
                    className="relative h-full w-full shrink-0"
                    inert={i !== index}
                    aria-hidden={i !== index || undefined}
                  >
                    {slide.kind === "video" ? (
                      <video
                        ref={(el) => {
                          videoRefs.current[i] = el;
                        }}
                        src={slide.src}
                        poster={slide.poster || undefined}
                        controls
                        autoPlay={i === index}
                        loop={gallery}
                        playsInline
                        preload={Math.abs(i - index) <= 1 ? "auto" : "none"}
                        className="absolute inset-0 size-full object-cover"
                        aria-label={slide.alt || item.title}
                      />
                    ) : (
                      <Image
                        src={slide.src}
                        alt={slide.alt ?? ""}
                        fill
                        sizes="(min-width: 1024px) 45vw, 90vw"
                        className="object-cover"
                        loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
                        unoptimized={!slide.src.startsWith("/")}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {gallery ? (
              <div className="mt-4 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => go(index - 1)}
                  aria-disabled={index === 0}
                  aria-label="Previous slide"
                  className="flex size-11 items-center justify-center rounded-full border border-cream/25 transition-colors hover:bg-cream hover:text-ink aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:hover:text-cream"
                >
                  <ChevronLeft size={18} />
                </button>
                <p aria-live="polite" className="min-w-14 text-center text-sm font-bold tracking-[0.14em] tabular-nums">
                  {index + 1} / {count}
                </p>
                <button
                  type="button"
                  onClick={() => go(index + 1)}
                  aria-disabled={index === count - 1}
                  aria-label="Next slide"
                  className="flex size-11 items-center justify-center rounded-full border border-cream/25 transition-colors hover:bg-cream hover:text-ink aria-disabled:cursor-default aria-disabled:opacity-30 aria-disabled:hover:bg-transparent aria-disabled:hover:text-cream"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            ) : null}
          </div>

          <div className="animate-rise w-full max-w-md" style={{ "--delay": "150ms" } as React.CSSProperties}>
            {item.meta ? <p className="text-[0.7rem] font-bold tracking-[0.22em] text-sage-soft uppercase">{item.meta}</p> : null}
            <h2 id="lightbox-title" className="mt-4 font-serif text-[clamp(2.2rem,4vw,3.4rem)] leading-[1]">
              {item.title}
            </h2>
            {item.summary ? <p className="mt-5 text-[1.02rem] leading-relaxed text-muted-dark">{item.summary}</p> : null}
            <a
              href="#contact"
              data-quote-interest="Discuss a project"
              onClick={close}
              className="group/btn mt-8 inline-flex h-12 items-center gap-2.5 rounded-full bg-sage-soft px-6 text-sm font-bold text-ink transition-colors hover:bg-cream"
            >
              {ctaLabel}
              <ArrowUpRight size={15} className="transition-transform group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </a>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
