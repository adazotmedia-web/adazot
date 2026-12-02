"use client";

import { useEffect } from "react";

/**
 * One small script for every scroll- and pointer-driven effect on the page:
 *
 *  [data-reveal]         fades/slides in once (styles in globals.css)
 *  [data-parallax="0.1"] moves at a different speed while scrolling (desktop)
 *  [data-progress]       exposes --progress (0 → 1) as it crosses the viewport
 *  [data-magnetic]       buttons that lean towards the cursor
 *  [data-spotlight]      exposes --mx / --my for a cursor-following glow
 *  html --page-progress  how far down the page the visitor is
 *
 * Everything degrades gracefully: without JavaScript, or with reduced motion,
 * content is simply shown in place.
 */
export function ScrollEffects() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const cleanups: Array<() => void> = [];

    /* ── Reveal ─────────────────────────────────────────── */
    if (!reduced) {
      const elements = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) el.classList.add("is-revealed");
      }
      root.classList.add("reveal-ready");
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-revealed");
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.06 },
      );
      for (const el of elements) if (!el.classList.contains("is-revealed")) observer.observe(el);
      cleanups.push(() => {
        observer.disconnect();
        root.classList.remove("reveal-ready");
      });
    }

    /* ── Scroll-linked values ───────────────────────────── */
    const parallax = Array.from(document.querySelectorAll<HTMLElement>("[data-parallax]"));
    const progress = Array.from(document.querySelectorAll<HTMLElement>("[data-progress]"));
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const max = root.scrollHeight - vh;
      root.style.setProperty("--page-progress", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
      if (reduced) return;

      const desktop = window.innerWidth >= 1024;
      for (const el of parallax) {
        if (!desktop) {
          el.style.removeProperty("--py");
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > vh + 200) continue;
        const speed = Number(el.dataset.parallax) || 0;
        const offset = (rect.top + rect.height / 2 - vh / 2) * speed;
        el.style.setProperty("--py", `${offset.toFixed(1)}px`);
      }
      for (const el of progress) {
        const rect = el.getBoundingClientRect();
        const start = vh * 0.85;
        const distance = rect.height + vh * 0.3;
        const p = Math.min(1, Math.max(0, (start - rect.top) / distance));
        el.style.setProperty("--progress", p.toFixed(3));
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    cleanups.push(() => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
    });

    /* ── Pointer effects (mouse/trackpad only) ──────────── */
    if (finePointer && !reduced) {
      for (const el of document.querySelectorAll<HTMLElement>("[data-magnetic]")) {
        const move = (event: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          const x = (event.clientX - rect.left - rect.width / 2) * 0.22;
          const y = (event.clientY - rect.top - rect.height / 2) * 0.3;
          el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        };
        const leave = () => {
          el.style.transform = "";
        };
        el.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        });
      }
    }

    if (finePointer) {
      for (const el of document.querySelectorAll<HTMLElement>("[data-spotlight]")) {
        const move = (event: PointerEvent) => {
          const rect = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          el.style.setProperty("--my", `${event.clientY - rect.top}px`);
        };
        el.addEventListener("pointermove", move);
        cleanups.push(() => el.removeEventListener("pointermove", move));
      }
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return null;
}
