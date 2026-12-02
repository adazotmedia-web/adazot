"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { openLightbox } from "./MediaLightbox";

export interface HeroReelData {
  title: string;
  label: string;
  src: string;
  /** Reels are usually videos, but a photo works too. */
  kind: "video" | "image";
  poster: string;
  alt: string;
  soundSrc: string;
}

/**
 * The hero's fanned stack of vertical reels.
 *  - Both reels loop silently while the hero is on screen (paused otherwise).
 *  - Tap the back reel to bring it forward; “Watch with sound” opens the full cut.
 *  - Story-style progress bar on the front reel, an ambient glow sampled
 *    from the playing video, and a gentle 3D tilt that follows the cursor.
 *  - Reduced motion: no autoplay, no tilt — posters with play buttons instead.
 */
export function HeroReels({ reels, watchLabel }: { reels: HeroReelData[]; watchLabel: string }) {
  const [front, setFront] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reduced = usePrefersReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const videos = useRef<Array<HTMLVideoElement | null>>([]);
  const userPaused = useRef(false);

  const shouldPlay = !reduced && playing;

  // Play only while the hero is visible.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const all = () => videos.current.filter((v): v is HTMLVideoElement => Boolean(v));
    for (const v of all()) {
      v.muted = true;
      v.defaultMuted = true;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        for (const v of all()) {
          if (entry.isIntersecting && shouldPlay) v.play().catch(() => undefined);
          else v.pause();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, [shouldPlay]);

  // Story progress bar + ambient glow follow the front video.
  useEffect(() => {
    const video = videos.current[front];
    const bar = barRef.current;
    const canvas = glowRef.current;
    if (!video) return;
    const onTime = () => {
      if (bar && video.duration) bar.style.transform = `scaleX(${(video.currentTime / video.duration).toFixed(3)})`;
    };
    video.addEventListener("timeupdate", onTime);
    const ctx = canvas?.getContext("2d", { willReadFrequently: false });
    const paint = () => {
      if (ctx && video.readyState >= 2) ctx.drawImage(video, 0, 0, 18, 32);
    };
    paint();
    const timer = window.setInterval(() => {
      if (!video.paused) paint();
    }, 160);
    video.addEventListener("loadeddata", paint);
    return () => {
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("loadeddata", paint);
      window.clearInterval(timer);
    };
  }, [front]);

  // Cursor tilt (mouse/trackpad only).
  useEffect(() => {
    const stage = stageRef.current;
    const tilt = tiltRef.current;
    if (!stage || !tilt || reduced || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const move = (event: PointerEvent) => {
      // Hold still while the pointer is over a button so click targets never shift.
      if ((event.target as Element | null)?.closest("button")) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        tilt.style.transform = `rotateX(${(-y * 4).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg)`;
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      tilt.style.transform = "";
    };
    stage.addEventListener("pointermove", move);
    stage.addEventListener("pointerleave", leave);
    return () => {
      stage.removeEventListener("pointermove", move);
      stage.removeEventListener("pointerleave", leave);
      cancelAnimationFrame(frame);
    };
  }, [reduced]);

  const togglePlay = () => {
    const next = !playing;
    userPaused.current = !next;
    setPlaying(next);
    for (const v of videos.current) {
      if (!v) continue;
      if (next) v.play().catch(() => undefined);
      else v.pause();
    }
  };

  const watch = (reel: HeroReelData) =>
    openLightbox({ kind: "video", src: reel.soundSrc || reel.src, poster: reel.poster, alt: reel.alt, title: reel.title, meta: reel.label });

  const single = reels.length === 1;
  const hasVideo = reels.some((r) => r.kind === "video");

  return (
    <div ref={stageRef} className="group/stage relative h-full w-full [perspective:1600px]">
      {/* Ambient glow sampled from the front video. */}
      <canvas
        ref={glowRef}
        width={18}
        height={32}
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[78%] w-[62%] -translate-x-[30%] -translate-y-1/2 scale-110 rounded-full opacity-70 blur-[64px] saturate-[1.6]"
      />

      <div ref={tiltRef} className="relative h-full w-full transition-transform duration-700 ease-out [transform-style:preserve-3d]">
        {reels.map((reel, i) => {
          const isFront = i === front;
          return (
            <div
              key={reel.src + i}
              className={cn(
                "absolute top-1/2 left-1/2 aspect-[9/16] h-[94%] overflow-hidden rounded-[28px] bg-ink ring-1 ring-ink/10",
                "shadow-[0_50px_90px_-35px_rgba(28,28,26,0.75)] transition-[translate,rotate,scale,filter] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                single
                  ? "z-20 -translate-x-1/2 -translate-y-1/2 rotate-[2deg]"
                  : isFront
                    ? "z-20 -translate-x-[30%] -translate-y-1/2 rotate-[3deg] sm:-translate-x-[24%]"
                    : "z-10 -translate-x-[80%] -translate-y-[47%] -rotate-[8deg] scale-[0.82] brightness-[0.85] group-hover/stage:-translate-x-[90%] group-hover/stage:-rotate-[11deg] sm:-translate-x-[86%] sm:group-hover/stage:-translate-x-[96%]",
              )}
            >
              {reel.kind === "image" ? (
                <Image
                  src={reel.src}
                  alt={reel.alt}
                  fill
                  sizes="(min-width: 1024px) 26vw, 60vw"
                  preload={i === 0}
                  unoptimized={!reel.src.startsWith("/") || /.svg$/i.test(reel.src)}
                  className="object-cover"
                />
              ) : (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={reel.src}
                  poster={reel.poster || undefined}
                  muted
                  loop
                  playsInline
                  autoPlay={!reduced}
                  preload={i === 0 ? "auto" : "metadata"}
                  aria-label={reel.alt || reel.title}
                  className="absolute inset-0 size-full object-cover"
                />
              )}
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/75" />

              {/* Story-style progress bar */}
              {isFront && reel.kind === "video" ? (
                <span aria-hidden="true" className="absolute inset-x-4 top-4 h-[3px] overflow-hidden rounded-full bg-cream/25">
                  <span ref={barRef} className="block h-full origin-left scale-x-0 bg-cream transition-transform duration-200 ease-linear" />
                </span>
              ) : null}

              <span className="absolute top-8 left-4 rounded-full bg-cream/90 px-2.5 py-1 text-[0.62rem] font-bold tracking-[0.18em] text-ink uppercase backdrop-blur">
                {reel.label}
              </span>

              <div className={cn("absolute inset-x-4 bottom-4 transition-opacity duration-500", isFront || single ? "opacity-100" : "opacity-0")}>
                <p className="font-serif text-[clamp(1.2rem,2vw,1.6rem)] leading-tight text-cream">{reel.title}</p>
                {(isFront || single) && reel.kind === "video" && watchLabel ? (
                  <button
                    type="button"
                    onClick={() => watch(reel)}
                    className="mt-3 inline-flex h-10 items-center gap-2 rounded-full bg-cream px-4 text-[0.8rem] font-bold text-ink transition-transform hover:scale-[1.04] active:scale-95"
                  >
                    <Volume size={15} />
                    {watchLabel}
                  </button>
                ) : null}
              </div>

              {!isFront && !single ? (
                <button type="button" onClick={() => setFront(i)} className="absolute inset-0 z-10 cursor-pointer rounded-[28px]" aria-label={`Bring “${reel.title}” to the front`} />
              ) : null}
            </div>
          );
        })}
      </div>

      {!reduced && hasVideo ? (
        <button
          type="button"
          onClick={togglePlay}
          className="absolute right-1 bottom-0 z-30 flex size-10 items-center justify-center rounded-full border border-ink/15 bg-cream/80 text-ink backdrop-blur transition-colors hover:bg-ink hover:text-cream sm:right-4"
          aria-label={playing ? "Pause hero videos" : "Play hero videos"}
        >
          {playing ? <Pause size={13} /> : <Play size={13} />}
        </button>
      ) : null}
    </div>
  );
}
