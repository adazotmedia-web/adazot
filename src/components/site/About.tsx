import { AccentText } from "@/components/ui/AccentText";
import { Mark } from "@/components/ui/Brand";
import { ButtonIcon, ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight, Instagram } from "@/components/ui/Icons";
import { Container, Eyebrow } from "@/components/ui/Section";
import type { AboutContent, LabelsContent, Settings } from "@/lib/content/types";
import { instagramHandle } from "@/lib/utils";
import { WordTicker } from "./WordTicker";

export function About({ about, disciplines, settings, labels }: { about: AboutContent; disciplines: string[]; settings: Settings; labels: LabelsContent }) {
  const words = about.body.split(/\s+/).filter(Boolean);

  return (
    <section id="about" aria-labelledby="about-heading" className="relative py-24 sm:py-32">
      <Container className="grid gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-7">
          <div data-reveal>
            {about.eyebrow ? <Eyebrow index="01">{about.eyebrow}</Eyebrow> : null}
            <h2 id="about-heading" className="mt-6 font-serif text-[clamp(2.7rem,6.4vw,5.6rem)] leading-[0.95] tracking-[-0.015em]">
              <AccentText text={about.heading} accentClassName="text-plum" />
            </h2>
          </div>

          {/* Words light up one by one as the paragraph scrolls into view. */}
          <p
            data-progress
            style={{ "--n": words.length } as React.CSSProperties}
            className="mt-10 max-w-[34ch] text-[clamp(1.3rem,2.3vw,1.9rem)] leading-[1.4] font-medium tracking-[-0.01em] text-ink"
          >
            {words.map((word, i) => (
              <span key={i} className="hl-word" style={{ "--i": i } as React.CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>

          {about.primaryCta ? (
            <div data-reveal className="mt-12">
              <span data-magnetic className="inline-flex">
                <ButtonLink href="#contact" data-quote="" variant="dark" size="lg">
                  {about.primaryCta}
                  <ButtonIcon>
                    <ArrowUpRight size={16} />
                  </ButtonIcon>
                </ButtonLink>
              </span>
            </div>
          ) : null}
        </div>

        {/* Brand panel: what we do, on rotation */}
        <div className="lg:col-span-5 lg:pt-24">
          <div data-parallax="-0.08" className="parallax">
            <div
              data-reveal="clip"
              data-theme="dark"
              className="relative isolate overflow-hidden rounded-[32px] bg-olive p-8 text-cream shadow-[0_50px_90px_-45px_rgba(51,46,23,0.9)] sm:p-10"
            >
              <Mark className="animate-float pointer-events-none absolute -right-10 -bottom-12 -z-10 h-[78%] text-cream/[0.07]" />
              <div aria-hidden="true" className="pointer-events-none absolute -top-24 -left-24 -z-10 size-72 rounded-full bg-sage/40 blur-[80px]" />

              <p className="text-[0.7rem] font-bold tracking-[0.24em] text-sage-soft uppercase">{labels.aboutPanelLabel}</p>
              <p className="mt-10 font-serif text-[clamp(2.2rem,4.2vw,3.4rem)] leading-[1.02]">
                <AccentText text={labels.aboutPanelHeading} accentClassName="text-sage-soft" />
                <WordTicker words={disciplines} className="block text-sage-soft italic" />
              </p>

              <ul className="mt-12 flex flex-wrap gap-2">
                {disciplines.map((d) => (
                  <li key={d} className="rounded-full border border-cream/20 px-3 py-1.5 text-[0.75rem] font-semibold text-cream/85">
                    {d}
                  </li>
                ))}
              </ul>

              <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-cream/15 pt-6 text-[0.82rem] text-cream/75">
                <span>{settings.location}</span>
                {settings.instagram ? (
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="-my-2 inline-flex min-h-11 items-center gap-2 font-semibold text-cream hover:text-sage-soft">
                    <Instagram size={16} />
                    {instagramHandle(settings.instagram)}
                    <span className="sr-only">(opens Instagram)</span>
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
