import { Fragment, type ReactNode } from "react";
import { preload } from "react-dom";
import { ButtonIcon, ButtonLink } from "@/components/ui/Button";
import { ArrowDownRight, Play } from "@/components/ui/Icons";
import { Container } from "@/components/ui/Section";
import type { HeroContent, LabelsContent, Settings } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { HeroClip } from "./HeroClip";
import { HeroReels, type HeroReelData } from "./HeroReels";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as React.CSSProperties;

/**
 * Splits the CMS headline into individually animated words. `*word*` becomes
 * the italic accent; `[clip]` becomes the inline video.
 */
function animatedLine(line: string, counter: { i: number }, clip: ReactNode) {
  return line
    .split(/(\[clip\]|\*[^*]+\*)/gi)
    .filter(Boolean)
    .map((part, p) => {
      if (/^\[clip\]$/i.test(part)) return <Fragment key={p}>{clip}</Fragment>;
      const accent = part.length > 2 && part.startsWith("*") && part.endsWith("*");
      const text = accent ? part.slice(1, -1) : part;
      return (
        <Fragment key={p}>
          {text.split(/(\s+)/).map((token, t) =>
            /^\s+$/.test(token) ? (
              " "
            ) : token ? (
              <span key={t} className="word">
                <span className={cn(accent && "text-plum italic")} style={{ "--d": `${120 + counter.i++ * 80}ms` } as React.CSSProperties}>
                  {token}
                </span>
              </span>
            ) : null,
          )}
        </Fragment>
      );
    });
}

export function Hero({ hero, settings, labels }: { hero: HeroContent; settings: Settings; labels: LabelsContent }) {
  const lines = hero.heading
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  const subtitle = lines.length > 1 ? lines[lines.length - 1] : "";
  const mainLines = lines.length > 1 ? lines.slice(0, -1) : lines;
  const clip = hero.clip.src ? <HeroClip src={hero.clip.src} poster={hero.clip.poster} /> : null;
  const counter = { i: 0 };

  const reels: HeroReelData[] = hero.reels
    .filter((r) => r.media.src)
    .map((r) => ({
      title: r.title,
      label: r.label,
      src: r.media.src,
      kind: r.media.type === "image" ? "image" : "video",
      poster: r.media.poster,
      alt: r.media.alt,
      soundSrc: r.sound.src,
    }));
  // The first reel's poster is the largest image above the fold: fetch it early.
  const firstStill = reels[0]?.kind === "image" ? "" : reels[0]?.poster;
  if (firstStill) preload(firstStill, { as: "image", fetchPriority: "high" });

  return (
    <section id="home" aria-labelledby="hero-heading" className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-32 lg:flex lg:min-h-[100svh] lg:items-center lg:pt-28 lg:pb-14">
      {/* Atmosphere: editorial guides + soft colour fields */}
      <div aria-hidden="true" className="guides pointer-events-none absolute inset-0 -z-10 opacity-70" />
      <div aria-hidden="true" className="animate-float pointer-events-none absolute -top-24 right-[-10%] -z-10 size-[42rem] rounded-full bg-sage/30 blur-[120px]" />
      <div aria-hidden="true" className="animate-float pointer-events-none absolute bottom-[-20%] left-[-12%] -z-10 size-[30rem] rounded-full bg-rose/35 blur-[120px]" style={delay(-3000)} />

      <Container className="grid items-center gap-x-8 gap-y-10 lg:grid-cols-12 lg:gap-y-0">
        <div className="lg:col-span-7 lg:row-start-1 lg:self-end">
          {hero.eyebrow ? (
            <p className="animate-rise inline-flex items-center gap-2 rounded-full border border-ink/12 bg-paper/70 py-1.5 pr-3.5 pl-1.5 text-[0.64rem] font-bold tracking-[0.1em] whitespace-nowrap text-ink/80 uppercase backdrop-blur sm:gap-2.5 sm:pr-4 sm:pl-2 sm:text-[0.72rem] sm:tracking-[0.16em]">
              <span aria-hidden="true" className="relative flex size-5 items-center justify-center">
                <span className="animate-pulse-ring absolute inset-0 rounded-full bg-sage" />
                <span className="relative size-2 rounded-full bg-sage-deep" />
              </span>
              {hero.eyebrow}
            </p>
          ) : null}

          <h1
            id="hero-heading"
            className="mt-7 font-serif text-[clamp(3.4rem,15vw,6.8rem)] leading-[0.92] tracking-[-0.02em] text-ink sm:mt-8 lg:text-[clamp(4.6rem,7.2vw,7.6rem)]"
          >
            {mainLines.map((line, i) => (
              <span key={i} className="block">
                {animatedLine(line, counter, clip)}
              </span>
            ))}
            {subtitle ? (
              <span
                className="animate-rise mt-7 flex items-center gap-4 font-sans text-[clamp(0.85rem,2.6vw,1.15rem)] leading-snug font-extrabold tracking-[0.16em] text-sage-deep uppercase"
                style={delay(620)}
              >
                <span aria-hidden="true" className="h-px w-10 shrink-0 bg-sage-deep/60 sm:w-14" />
                {subtitle}
              </span>
            ) : null}
          </h1>
        </div>

        {reels.length ? (
          <div className="animate-stage relative mx-auto h-[min(118vw,500px)] w-full max-w-[520px] sm:h-[560px] lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:h-[min(78svh,700px)] lg:max-w-none" style={delay(300)}>
            <HeroReels reels={reels} watchLabel={labels.heroWatch} />
          </div>
        ) : null}

        <div className="lg:col-span-7 lg:row-start-2 lg:self-start">
          {hero.body ? (
            <p className="animate-rise mt-2 max-w-[46ch] lg:mt-7 text-[1.05rem] leading-relaxed text-muted sm:text-lg" style={delay(760)}>
              {hero.body}
            </p>
          ) : null}

          <div className="animate-rise mt-9 flex flex-wrap items-center gap-3" style={delay(880)}>
            <span data-magnetic className="inline-flex">
              <ButtonLink href="#contact" data-quote="" variant="dark" size="lg">
                {hero.primaryCta}
                <ButtonIcon>
                  <ArrowDownRight size={16} />
                </ButtonIcon>
              </ButtonLink>
            </span>
            {hero.secondaryCta ? (
              <ButtonLink href="#work" variant="outline" size="lg">
                <span aria-hidden="true" className="flex size-6 items-center justify-center rounded-full bg-ink text-cream transition-colors group-hover/btn:bg-cream group-hover/btn:text-ink">
                  <Play size={9} />
                </span>
                {hero.secondaryCta}
              </ButtonLink>
            ) : null}
          </div>

          {hero.meta || settings.location ? (
            <p className="animate-fade mt-10 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.8rem] font-semibold text-muted" style={delay(1100)}>
              {hero.meta ? <span>{hero.meta}</span> : null}
              {hero.meta && settings.location ? <span aria-hidden="true" className="hidden size-1 rounded-full bg-muted/50 sm:block" /> : null}
              {settings.location ? <span>{settings.location}</span> : null}
            </p>
          ) : null}
        </div>

      </Container>

      {/* Scroll cue (desktop) */}
      <a href="#about" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[0.62rem] font-bold tracking-[0.3em] text-muted uppercase lg:flex">
        {labels.heroScroll}
        <span aria-hidden="true" className="relative h-10 w-px overflow-hidden bg-ink/10">
          <span className="animate-scroll-cue absolute inset-0 bg-ink" />
        </span>
      </a>
    </section>
  );
}
