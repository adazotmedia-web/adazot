import { MediaFrame } from "@/components/media/MediaFrame";
import type { FallbackVariant } from "@/components/media/FallbackArt";
import { ButtonIcon, ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight, Play } from "@/components/ui/Icons";
import { Container, SectionHeader } from "@/components/ui/Section";
import type { LabelsContent, MediaRef, WorkContent, WorkItem } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import type { LightboxItem, LightboxSlide } from "./MediaLightbox";
import { WorkCarousel } from "./WorkCarousel";

const FALLBACKS: FallbackVariant[] = ["reel", "moodboard", "feed"];

/**
 * Splits items into consecutive runs (as even as possible, e.g. 7 → 3·2·2)
 * so the mobile swipe row keeps the natural order.
 */
function columns<T>(items: T[], count: number): T[][] {
  const base = Math.floor(items.length / count);
  const extra = items.length % count;
  const cols: T[][] = [];
  let start = 0;
  for (let c = 0; c < count; c++) {
    const size = base + (c < extra ? 1 : 0);
    cols.push(items.slice(start, start + size));
    start += size;
  }
  return cols.filter((col) => col.length);
}

const toSlide = (media: MediaRef, src = media.src): LightboxSlide => ({
  kind: media.type === "video" ? "video" : "image",
  src,
  poster: media.poster,
  alt: media.alt,
});

export function Work({ work, labels }: { work: WorkContent; labels: LabelsContent }) {
  const cols = columns(work.items, 3);
  const speeds = ["0.04", "-0.07", "0.02"];

  return (
    <section id="work" aria-labelledby="work-heading" data-theme="dark" className="relative overflow-hidden bg-ink py-24 text-cream sm:py-32">
      <div aria-hidden="true" className="pointer-events-none absolute top-0 left-1/2 -z-0 h-[40rem] w-[70rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sage/10 blur-[140px]" />
      <Container className="relative">
        <SectionHeader id="work-heading" index="03" tone="dark" eyebrow={work.eyebrow} heading={work.heading} body={work.body} />

        {/* Mobile: swipeable row. md+: three staggered columns with parallax. */}
        <div className="no-scrollbar -mx-5 mt-14 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-4 sm:-mx-8 sm:scroll-px-8 sm:px-8 md:mx-0 md:grid md:snap-none md:grid-cols-3 md:gap-5 md:overflow-visible md:px-0 lg:mt-20 lg:gap-7">
          {cols.map((col, c) => (
            <div
              key={c}
              data-parallax={speeds[c]}
              className={cn("parallax contents md:flex md:flex-col md:gap-5 lg:gap-7", c === 1 && "md:pt-24", c === 2 && "md:pt-10")}
            >
              {col.map((item, i) => {
                const index = cols.slice(0, c).reduce((n, cc) => n + cc.length, 0) + i;
                return <WorkCard key={index} item={item} index={index} labels={labels} />;
              })}
            </div>
          ))}
        </div>
        <p className="mt-2 text-center text-xs text-muted-dark md:hidden" aria-hidden="true">
          {labels.workSwipeHint}
        </p>

        {work.ctaLabel ? (
          <div data-reveal className="mt-14 flex justify-center lg:mt-20">
            <span data-magnetic className="inline-flex">
              <ButtonLink href="#contact" data-quote-interest="Discuss a project" variant="light" size="lg">
                {work.ctaLabel}
                <ButtonIcon>
                  <ArrowUpRight size={16} />
                </ButtonIcon>
              </ButtonLink>
            </span>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

function WorkCard({ item, index, labels }: { item: WorkItem; index: number; labels: LabelsContent }) {
  // The cover plus any further frames of the same post.
  const frames = [item.media, ...(item.slides ?? []).map((s) => s.media)].filter((m) => m.src);
  const isCarousel = frames.length > 1;
  const isVideo = !isCarousel && item.media.type === "video" && Boolean(item.media.src);
  const meta = [item.industry, item.service].filter(Boolean).join(" · ");
  const sizes = "(min-width: 768px) 31vw, 78vw";
  const lightbox: LightboxItem | null = frames.length
    ? {
        ...toSlide(frames[0], isVideo ? item.sound.src || item.media.src : frames[0].src),
        title: item.title,
        meta: [item.client, meta].filter(Boolean).join(" — "),
        summary: item.summary,
        ...(isCarousel ? { slides: frames.map((m, i) => toSlide(m, i === 0 && m.type === "video" ? item.sound.src || m.src : m.src)) } : {}),
      }
    : null;

  return (
    <article
      data-reveal
      style={{ "--reveal-delay": `${(index % 3) * 110}ms` } as React.CSSProperties}
      className="group relative w-[78vw] max-w-[340px] shrink-0 snap-start sm:w-[46vw] md:w-auto md:max-w-none"
    >
      <div className={cn("relative overflow-hidden rounded-[26px] bg-ink-2 ring-1 ring-cream/5", isVideo ? "aspect-[4/5] md:aspect-[9/16]" : "aspect-[4/5]")}>
        {isCarousel && lightbox ? (
          // Slightly different timings so neighbouring carousels don’t all change at once.
          <WorkCarousel slides={frames} title={item.title} lightbox={lightbox} sizes={sizes} interval={4000 + (index % 3) * 600} />
        ) : (
          <MediaFrame
            media={item.media}
            fallback={FALLBACKS[index % FALLBACKS.length]}
            sizes={sizes}
            imageClassName="transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
            controlsClassName="top-4 bottom-auto right-4"
          />
        )}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent opacity-80" />

        {/* Hover badge */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-1/2 flex size-24 -translate-x-1/2 -translate-y-1/2 scale-50 items-center justify-center rounded-full bg-sage-soft text-[0.7rem] font-extrabold tracking-[0.18em] text-ink uppercase opacity-0 transition-[scale,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:opacity-100"
        >
          {isVideo ? <Play size={20} /> : labels.workViewBadge}
        </span>

        {isVideo ? (
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink/70 px-2.5 py-1 text-[0.62rem] font-bold tracking-[0.16em] text-cream uppercase backdrop-blur">
            <span className="animate-blink size-1.5 rounded-full bg-[#e0474c]" />
            {labels.workReelBadge}
          </span>
        ) : null}
      </div>

      <div className="mt-5 px-1">
        {meta ? <p className="text-[0.66rem] font-bold tracking-[0.2em] text-sage-soft uppercase">{meta}</p> : null}
        <h3 className="mt-2 font-serif text-[clamp(1.6rem,2.3vw,2.1rem)] leading-[1.05] text-cream">{item.title}</h3>
        {item.client ? <p className="mt-1 text-sm font-semibold text-cream/70">{item.client}</p> : null}
        {item.summary ? <p className="mt-3 text-[0.93rem] leading-relaxed text-muted-dark">{item.summary}</p> : null}
      </div>

      {lightbox && !isCarousel ? (
        <button
          type="button"
          data-lightbox={JSON.stringify(lightbox)}
          className="absolute inset-0 z-10 rounded-[26px] focus-visible:outline-offset-4"
          aria-label={`Open ${item.title}${isVideo ? " (plays with sound)" : ""}`}
        />
      ) : null}
    </article>
  );
}
