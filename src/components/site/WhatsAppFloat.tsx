"use client";

import { useEffect, useState } from "react";
import { WhatsApp } from "@/components/ui/Icons";
import { cn } from "@/lib/utils";

/** Persistent WhatsApp shortcut. Slides in once the visitor scrolls past the hero. */
export function WhatsAppFloat({ href, tooltip, businessName }: { href: string; tooltip: string; businessName: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${tooltip || "WhatsApp"} — ${businessName} (opens WhatsApp)`}
      className={cn(
        "group fixed right-4 z-40 flex size-14 items-center justify-center rounded-full bg-whatsapp text-white shadow-[0_18px_40px_-12px_rgba(37,211,102,0.6)] transition-[translate,opacity,scale] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-110 sm:right-6",
        "bottom-[calc(1rem+env(safe-area-inset-bottom))] sm:bottom-6",
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-24 opacity-0",
      )}
    >
      <span aria-hidden="true" className="animate-pulse-ring absolute inset-0 rounded-full bg-whatsapp" />
      <WhatsApp size={28} className="relative" />
      {tooltip ? (
        <span className="pointer-events-none absolute right-full mr-3 hidden rounded-full bg-ink px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-cream opacity-0 transition-opacity group-hover:opacity-100 sm:block">
          {tooltip}
        </span>
      ) : null}
    </a>
  );
}
