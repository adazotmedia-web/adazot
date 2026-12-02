"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "@/components/ui/Icons";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Muted, looping background video that:
 *  - doesn't download until it is near the viewport (unless `eager`),
 *  - pauses when scrolled away (saves battery/CPU),
 *  - never autoplays for people who prefer reduced motion,
 *  - always offers a pause/play button (WCAG 2.2.2),
 *  - fades in over whatever is behind it, and stays hidden if it fails to load.
 */
export function LazyVideo({
  src,
  poster,
  label,
  eager = false,
  className,
  controlsClassName,
}: {
  src: string;
  poster?: string;
  label?: string;
  eager?: boolean;
  className?: string;
  controlsClassName?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [load, setLoad] = useState(eager);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          if (!userPaused.current && !reducedMotion) video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px" },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reducedMotion, load]);

  const toggle = () => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      setLoad(true);
      video.play().catch(() => undefined);
    } else {
      userPaused.current = true;
      video.pause();
    }
  };

  if (failed) return null;

  return (
    <>
      <video
        ref={ref}
        className={cn(
          "absolute inset-0 h-full w-full object-cover transition-opacity duration-700",
          ready || poster ? "opacity-100" : "opacity-0",
          className,
        )}
        src={load ? src : undefined}
        poster={poster || undefined}
        muted
        loop
        playsInline
        autoPlay={!reducedMotion}
        preload={load ? "auto" : "none"}
        aria-label={label || undefined}
        onLoadedData={() => setReady(true)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onError={() => setFailed(true)}
        disablePictureInPicture
      />
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "absolute right-4 bottom-4 z-20 flex size-10 items-center justify-center rounded-full bg-ink/55 text-cream backdrop-blur-md transition-colors hover:bg-ink/80",
          controlsClassName,
        )}
        aria-label={playing ? "Pause video" : "Play video"}
      >
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
    </>
  );
}
