"use client";

import { useState } from "react";
import { ArrowUpRight, SERVICE_ICONS } from "@/components/ui/Icons";
import type { ServiceItem } from "@/lib/content/types";
import { cn, pad2, splitTags } from "@/lib/utils";

interface Theme {
  bg: string;
  text: string;
  sub: string;
  chip: string;
  link: string;
  dark: boolean;
}

const THEMES: Theme[] = [
  { bg: "bg-ink", text: "text-cream", sub: "text-cream/70", chip: "border-cream/20 text-cream/80", link: "bg-sage-soft text-ink", dark: true },
  { bg: "bg-olive", text: "text-cream", sub: "text-cream/75", chip: "border-cream/25 text-cream/85", link: "bg-cream text-ink", dark: true },
  { bg: "bg-sage", text: "text-ink", sub: "text-ink/75", chip: "border-ink/20 text-ink/80", link: "bg-ink text-cream", dark: false },
  { bg: "bg-plum", text: "text-cream", sub: "text-cream/75", chip: "border-cream/25 text-cream/85", link: "bg-rose text-ink", dark: true },
  { bg: "bg-sand", text: "text-ink", sub: "text-muted", chip: "border-ink/15 text-ink/75", link: "bg-ink text-cream", dark: false },
];

/**
 * Desktop: expanding panels — hover, focus or tap one to open it.
 * Mobile/tablet: full cards, nothing hidden.
 * All text stays in the page for screen readers either way.
 */
export function ServicePanels({ items, linkLabel }: { items: ServiceItem[]; linkLabel: string }) {
  const [active, setActive] = useState(0);

  return (
    <>
      {/* Desktop panels */}
      <ul className="mt-16 hidden h-[clamp(520px,64vh,620px)] gap-3 lg:flex" data-reveal>
        {items.map((service, i) => {
          const theme = THEMES[i % THEMES.length];
          const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
          const open = i === active;
          return (
            <li
              key={i}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              data-theme={theme.dark ? "dark" : "light"}
              className={cn(
                "relative min-w-0 overflow-hidden rounded-[30px] transition-[flex-grow] duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)]",
                open ? "grow-[3.6]" : "grow",
                "basis-0",
                theme.bg,
                theme.text,
              )}
            >
              {/* Collapsed: number, vertical title, icon */}
              <div aria-hidden={open} className={cn("absolute inset-0 flex flex-col items-center justify-between py-8 transition-opacity duration-500", open ? "opacity-0" : "opacity-100 delay-300")}>
                <span className="text-[0.72rem] font-bold tracking-[0.2em] tabular-nums">{pad2(i + 1)}</span>
                <span className="font-serif text-[1.9rem] leading-none whitespace-nowrap [writing-mode:vertical-rl] rotate-180">{service.title}</span>
                <Icon className="size-9 opacity-80" />
              </div>

              {/* Expanded */}
              <div className={cn("absolute inset-0 flex min-w-[380px] flex-col p-8 transition-[opacity,translate] duration-700 xl:min-w-[470px] xl:p-10", open ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-6 opacity-0")}>
                <div className="flex items-start justify-between">
                  <span className="text-[0.72rem] font-bold tracking-[0.2em] tabular-nums">
                    {pad2(i + 1)} <span className="opacity-60">/ {pad2(items.length)}</span>
                  </span>
                  <Icon className="size-16" />
                </div>
                <div className="mt-auto">
                  <h3 className="font-serif text-[clamp(2.4rem,3.4vw,3.4rem)] leading-[0.98]">{service.title}</h3>
                  {service.description ? <p className={cn("mt-4 max-w-[40ch] text-[1.02rem] leading-relaxed", theme.sub)}>{service.description}</p> : null}
                  <div className="mt-7 flex flex-wrap items-center gap-2">
                    {splitTags(service.tags).map((tag) => (
                      <span key={tag} className={cn("rounded-full border px-3 py-1 text-[0.72rem] font-semibold", theme.chip)}>
                        {tag}
                      </span>
                    ))}
                  </div>
                  <a
                    href="#contact"
                    data-quote-service={service.title}
                    tabIndex={open ? 0 : -1}
                    className={cn("group/link mt-8 inline-flex h-11 items-center gap-2 rounded-full px-5 text-[0.85rem] font-bold transition-transform hover:scale-[1.03]", theme.link)}
                  >
                    {linkLabel}
                    <ArrowUpRight size={14} className="transition-transform group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5" />
                  </a>
                </div>
              </div>

              {/* Keyboard / touch: open this panel */}
              {!open ? (
                <button type="button" onClick={() => setActive(i)} className="absolute inset-0 z-10 rounded-[30px] focus-visible:outline-offset-[-6px]" aria-label={`Show ${service.title}`} />
              ) : null}
            </li>
          );
        })}
      </ul>

      {/* Mobile / tablet cards */}
      <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:hidden">
        {items.map((service, i) => {
          const theme = THEMES[i % THEMES.length];
          const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
          return (
            <li
              key={i}
              data-reveal
              data-theme={theme.dark ? "dark" : "light"}
              style={{ "--reveal-delay": `${(i % 2) * 90}ms` } as React.CSSProperties}
              className={cn("flex flex-col rounded-[26px] p-7", theme.bg, theme.text, i === items.length - 1 && items.length % 2 === 1 && "sm:col-span-2")}
            >
              <div className="flex items-start justify-between">
                <span className="text-[0.72rem] font-bold tracking-[0.2em] tabular-nums">{pad2(i + 1)}</span>
                <Icon className="draw-icon size-12" />
              </div>
              <h3 className="mt-10 font-serif text-[2.2rem] leading-[1]">{service.title}</h3>
              {service.description ? <p className={cn("mt-3 text-[0.98rem] leading-relaxed", theme.sub)}>{service.description}</p> : null}
              <div className="mt-5 flex flex-wrap gap-1.5">
                {splitTags(service.tags).map((tag) => (
                  <span key={tag} className={cn("rounded-full border px-2.5 py-1 text-[0.7rem] font-semibold", theme.chip)}>
                    {tag}
                  </span>
                ))}
              </div>
              <a href="#contact" data-quote-service={service.title} className={cn("mt-7 inline-flex h-11 items-center gap-2 self-start rounded-full px-5 text-[0.85rem] font-bold", theme.link)}>
                {linkLabel}
                <ArrowUpRight size={14} />
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
