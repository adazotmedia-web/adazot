"use client";

import { useEffect, useRef } from "react";

/** The small live video set inside the headline, where the owner typed [clip]. */
export function HeroClip({ src, poster }: { src: string; poster?: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(() => undefined);
  }, []);

  return (
    <span aria-hidden="true" className="hero-clip relative mx-[0.08em] inline-block h-[0.7em] w-[1.55em] overflow-hidden rounded-full bg-ink align-[-0.02em] shadow-[0_10px_30px_-12px_rgba(28,28,26,0.6)]">
      <video ref={ref} src={src} poster={poster || undefined} muted loop playsInline autoPlay preload="auto" className="absolute inset-0 size-full object-cover" />
    </span>
  );
}
