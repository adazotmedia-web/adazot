"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/ui/Brand";
import { ButtonIcon, ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight, Close, Mail, Menu, Phone, WhatsApp } from "@/components/ui/Icons";
import type { LabelsContent } from "@/lib/content/types";
import { cn } from "@/lib/utils";

export interface NavLink {
  href: string;
  label: string;
}

/**
 * Floating “island” header: transparent over the hero, then a compact
 * blurred pill. A sliding indicator follows the section in view, a hairline
 * shows reading progress, and phones get a full-screen menu (native <dialog>).
 */
export function SiteHeader({
  links,
  businessName,
  labels,
  logoSrc,
  logoLightSrc,
  email,
  phoneHref,
  whatsappHref,
}: {
  links: NavLink[];
  businessName: string;
  labels: LabelsContent;
  logoSrc: string;
  logoLightSrc: string;
  email: string;
  phoneHref: string | null;
  whatsappHref: string | null;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState(links[0]?.href ?? "");
  const [indicator, setIndicator] = useState<{ left: number; width: number } | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const ctaLabel = labels.headerCta;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Scrollspy: which section is around the middle of the screen?
  useEffect(() => {
    const sections = links.map((l) => document.querySelector<HTMLElement>(l.href)).filter((s): s is HTMLElement => Boolean(s));
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [links]);

  // Position the sliding pill under the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const list = navRef.current;
      const link = list?.querySelector<HTMLElement>(`a[href="${active}"]`);
      if (!list || !link) return setIndicator(null);
      const l = link.getBoundingClientRect();
      setIndicator({ left: l.left - list.getBoundingClientRect().left, width: l.width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active, scrolled]);

  const openMenu = () => dialogRef.current?.showModal();
  const closeMenu = () => dialogRef.current?.close();

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={cn(
          "relative mx-auto flex max-w-[1360px] items-center justify-between gap-4 rounded-full transition-[background-color,box-shadow,padding,border-color] duration-500",
          scrolled
            ? "border border-ink/10 bg-cream/80 py-2 pr-2 pl-5 shadow-[0_18px_40px_-22px_rgba(28,28,26,0.45)] backdrop-blur-xl"
            : "border border-transparent py-3 pr-3 pl-2 sm:pl-4",
        )}
      >
        <a href="#home" className="shrink-0 rounded-md">
          <Logo variant="color" src={logoSrc} alt={`${businessName} — home`} className={cn("w-auto transition-[height] duration-500", scrolled ? "h-9" : "h-10 sm:h-11")} preload />
        </a>

        <nav aria-label="Main" className="hidden xl:block">
          <ul ref={navRef} className="relative flex items-center gap-1 text-[0.88rem] font-semibold">
            {indicator ? (
              <li
                aria-hidden="true"
                className="absolute top-0 h-full rounded-full bg-ink/[0.07] transition-[left,width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ left: indicator.left, width: indicator.width }}
              />
            ) : null}
            {links.map((link) => (
              <li key={link.href} className="relative">
                <a
                  href={link.href}
                  aria-current={active === link.href ? "location" : undefined}
                  className={cn("block rounded-full px-3.5 py-2 transition-colors", active === link.href ? "text-ink" : "text-ink/60 hover:text-ink")}
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <span data-magnetic className="inline-flex">
            <ButtonLink href="#contact" data-quote="" variant="dark" className="h-11 px-5 max-[379px]:px-4">
              {ctaLabel}
              <ButtonIcon>
                <ArrowUpRight size={14} />
              </ButtonIcon>
            </ButtonLink>
          </span>
          <button
            type="button"
            onClick={openMenu}
            className="flex size-11 items-center justify-center rounded-full border border-ink/15 bg-cream/70 text-ink backdrop-blur transition-colors hover:bg-ink hover:text-cream xl:hidden"
            aria-label="Open menu"
            aria-haspopup="dialog"
          >
            <Menu size={20} />
          </button>
        </div>

        {/* Reading progress */}
        <span aria-hidden="true" className={cn("pointer-events-none absolute inset-x-6 -bottom-px h-[2px] overflow-hidden rounded-full transition-opacity duration-500", scrolled ? "opacity-100" : "opacity-0")}>
          <span className="block h-full origin-left bg-sage-deep" style={{ transform: "scaleX(var(--page-progress, 0))" }} />
        </span>
      </div>

      {/* Mobile menu */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        data-theme="dark"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-ink p-0 text-cream backdrop:bg-ink/60 open:flex open:flex-col"
      >
        <div aria-hidden="true" className="pointer-events-none absolute -top-32 -right-32 size-96 rounded-full bg-sage/25 blur-[100px]" />
        <div className="relative flex h-[76px] items-center justify-between px-5 sm:px-8">
          <Logo variant="white" src={logoLightSrc} alt={businessName} className="h-10 w-auto" />
          <button type="button" onClick={closeMenu} className="flex size-11 items-center justify-center rounded-full border border-cream/25" aria-label="Close menu" autoFocus>
            <Close size={20} />
          </button>
        </div>
        <nav aria-label="Mobile" className="relative flex-1 overflow-y-auto px-5 pt-4 sm:px-8">
          <ul>
            {links.map((link, i) => (
              <li key={link.href} className="menu-item border-b border-line-dark" style={{ "--i": i } as React.CSSProperties}>
                <a href={link.href} onClick={closeMenu} className="group flex items-center justify-between py-3.5 font-serif text-[2.4rem] leading-tight">
                  <span>
                    <span className="mr-3 align-middle font-sans text-[0.7rem] font-bold tracking-[0.2em] text-sage-soft">0{i + 1}</span>
                    {link.label}
                  </span>
                  <ArrowUpRight size={20} className="text-cream/40 transition-transform group-hover:rotate-45" />
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-item relative space-y-4 px-5 pt-6 pb-8 sm:px-8" style={{ "--i": links.length } as React.CSSProperties}>
          <ButtonLink href="#contact" data-quote="" onClick={closeMenu} variant="light" size="lg" className="w-full">
            {ctaLabel}
            <ArrowUpRight size={16} />
          </ButtonLink>
          <div className="grid grid-cols-3 gap-2">
            {phoneHref ? (
              <a href={phoneHref} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line-dark text-sm font-semibold">
                <Phone size={15} /> {labels.menuCall}
              </a>
            ) : null}
            {whatsappHref ? (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex h-12 items-center justify-center gap-2 rounded-full border border-line-dark text-sm font-semibold">
                <WhatsApp size={15} /> {labels.menuChat}
              </a>
            ) : null}
            {email ? (
              <a href={`mailto:${email}`} className="flex h-12 items-center justify-center gap-2 rounded-full border border-line-dark text-sm font-semibold">
                <Mail size={15} /> {labels.menuEmail}
              </a>
            ) : null}
          </div>
        </div>
      </dialog>
    </header>
  );
}
