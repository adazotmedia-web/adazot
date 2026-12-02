import { AccentText } from "@/components/ui/AccentText";
import { ButtonIcon, ButtonLink, type ButtonVariant } from "@/components/ui/Button";
import { ArrowUpRight, Check } from "@/components/ui/Icons";
import { Container, SectionHeader } from "@/components/ui/Section";
import type { PackageItem, PackagesContent } from "@/lib/content/types";
import { cn, pad2 } from "@/lib/utils";

/**
 * Package cards. Prices are never rendered — every card leads to the
 * inquiry form, which notes the package the visitor asked about.
 */

interface Theme {
  card: string;
  rule: string;
  check: string;
  tag: string;
  button: ButtonVariant;
  dark: boolean;
  featured?: boolean;
}

const THEMES: Theme[] = [
  { card: "bg-paper text-ink ring-1 ring-line", rule: "border-ink/10", check: "bg-sage-wash text-sage-deep", tag: "text-sage-deep", button: "outline", dark: false },
  { card: "bg-ink text-cream", rule: "border-cream/12", check: "bg-sage text-ink", tag: "text-sage-soft", button: "light", dark: true, featured: true },
  { card: "bg-sage-wash text-ink ring-1 ring-sage-deep/15", rule: "border-ink/10", check: "bg-plum text-cream", tag: "text-plum", button: "dark", dark: false },
];

const GRID: Record<number, string> = {
  1: "max-w-md mx-auto",
  2: "md:grid-cols-2 max-w-4xl mx-auto",
  3: "lg:grid-cols-3",
  4: "md:grid-cols-2 xl:grid-cols-4",
};

export function Packages({ packages }: { packages: PackagesContent }) {
  return (
    <section id="packages" aria-labelledby="packages-heading" className="relative bg-sand/60 py-24 sm:py-32">
      <Container>
        <SectionHeader id="packages-heading" index="05" eyebrow={packages.eyebrow} heading={packages.heading} body={packages.body} />
        <ul className={cn("mt-14 grid items-stretch gap-5 lg:mt-20 lg:gap-6", GRID[packages.items.length] ?? GRID[3])}>
          {packages.items.map((pkg, i) => (
            <li key={i} data-reveal="scale" style={{ "--reveal-delay": `${i * 120}ms` } as React.CSSProperties}>
              <PackageCard pkg={pkg} index={i} theme={THEMES[i % THEMES.length]} ctaLabel={packages.ctaLabel} />
            </li>
          ))}
        </ul>
        {packages.customNote || packages.note ? (
          <div data-reveal className="mx-auto mt-14 max-w-3xl text-center sm:mt-16">
            {packages.customNote ? (
              <p className="font-serif text-[clamp(1.7rem,3vw,2.5rem)] leading-[1.08] text-balance">
                <AccentText text={packages.customNote} accentClassName="text-plum" />
              </p>
            ) : null}
            {packages.note ? (
              <p className={cn("mx-auto max-w-[70ch] text-[0.85rem] leading-relaxed text-muted", packages.customNote && "mt-4")}>{packages.note}</p>
            ) : null}
          </div>
        ) : null}
      </Container>
    </section>
  );
}

function PackageCard({
  pkg,
  index,
  theme,
  ctaLabel,
}: {
  pkg: PackageItem;
  index: number;
  theme: Theme;
  ctaLabel: string;
}) {
  const id = `pkg-${index + 1}`;
  const card = (
    <article
      aria-labelledby={id}
      data-theme={theme.dark ? "dark" : "light"}
      className={cn("relative flex h-full flex-col overflow-hidden rounded-[30px] p-7 sm:p-9", theme.card, theme.featured && "rounded-[29px]")}
    >
      {theme.featured ? (
        <span aria-hidden="true" className="pointer-events-none absolute -top-24 -right-24 size-64 rounded-full bg-sage/25 blur-[70px]" />
      ) : null}

      <div className="relative flex items-center justify-between gap-3">
        <span className="text-[0.72rem] font-bold tracking-[0.2em] tabular-nums opacity-70">{pad2(index + 1)}</span>
        {pkg.badge ? (
          <span className="rounded-full bg-plum px-3 py-1 text-[0.62rem] font-bold tracking-[0.16em] text-cream uppercase">{pkg.badge}</span>
        ) : null}
      </div>

      <h3 id={id} className="relative mt-8 text-[0.85rem] font-extrabold tracking-[0.28em] uppercase">
        {pkg.name}
      </h3>
      {pkg.tagline ? <p className="relative mt-3 font-serif text-[clamp(1.9rem,2.6vw,2.4rem)] leading-[1.05]">{pkg.tagline}</p> : null}

      {pkg.features.length ? (
        <ul className={cn("relative mt-8 mb-10 space-y-3.5 border-t pt-7", theme.rule)}>
          {pkg.features.map((feature, i) => (
            <li key={i} className="grid grid-cols-[24px_1fr] items-start gap-3">
              <span aria-hidden="true" className={cn("mt-px flex size-6 items-center justify-center rounded-full", theme.check)}>
                <Check size={12} strokeWidth={2.6} />
              </span>
              <span className="text-[0.97rem] leading-snug">
                {feature.text}
                {feature.tag ? <span className={cn("ml-2 text-[0.6rem] font-bold tracking-[0.16em] uppercase", theme.tag)}>{feature.tag}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className={cn("relative mt-auto border-t pt-6", theme.rule)}>
        <ButtonLink href="#contact" data-quote-package={pkg.name} variant={theme.button} size="lg" className="w-full">
          {ctaLabel}
          <span className="sr-only"> for the {pkg.name} package</span>
          <ButtonIcon>
            <ArrowUpRight size={16} />
          </ButtonIcon>
        </ButtonLink>
      </div>
    </article>
  );

  if (!theme.featured) return <div className="h-full transition-transform duration-500 ease-out hover:-translate-y-1.5">{card}</div>;

  // Featured card: a slowly rotating sage → burgundy border.
  return (
    <div
      className="border-spin h-full rounded-[31px] p-px transition-transform duration-500 ease-out hover:-translate-y-1.5"
      style={{ background: "conic-gradient(from var(--angle), #9aa58a, #5e2a3d, #c5ccb8, #9aa58a)" }}
    >
      {card}
    </div>
  );
}
