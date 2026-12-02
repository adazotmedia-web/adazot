import { Mark } from "@/components/ui/Brand";
import { cn } from "@/lib/utils";

/**
 * Brand-coloured illustrations used wherever the owner hasn't uploaded a
 * photo or video yet, so the page never shows an empty box. Purely
 * decorative (aria-hidden) and built from CSS/SVG, with no network requests.
 */
export type FallbackVariant = "spotlight" | "moodboard" | "feed" | "reel";

export function FallbackArt({ variant, className }: { variant: FallbackVariant; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("absolute inset-0 overflow-hidden", className)}>
      {variant === "spotlight" && <Spotlight />}
      {variant === "moodboard" && <Moodboard />}
      {variant === "feed" && <Feed />}
      {variant === "reel" && <Reel />}
    </div>
  );
}

/** A studio set lit by a single spotlight (hero). */
function Spotlight() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(130%_85%_at_55%_0%,#3b3525_0%,#1b1a15_55%,#0f0e0b_100%)]">
      {/* back wall + floor line */}
      <div className="absolute inset-x-0 top-[66%] h-px bg-cream/10" />
      <div className="absolute inset-x-0 top-[66%] bottom-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.15),rgba(0,0,0,0.55))]" />
      <div className="absolute inset-y-0 left-[18%] w-px bg-cream/5" />
      <div className="absolute inset-y-0 right-[22%] w-px bg-cream/5" />
      {/* cool rim light, left */}
      <div className="absolute top-[12%] -left-[18%] h-[70%] w-[55%] bg-[radial-gradient(closest-side,rgba(83,116,186,0.42),transparent)]" />
      <div className="absolute top-[18%] left-[7%] h-[46%] w-[3px] rounded-full bg-[linear-gradient(180deg,rgba(150,180,240,0.85),rgba(150,180,240,0.1))] blur-[1px]" />
      {/* the beam */}
      <div className="animate-beam absolute top-[2%] left-[58%] h-[78%] w-[64%] origin-top -translate-x-1/2 [clip-path:polygon(47%_0,53%_0,100%_100%,0_100%)] bg-[linear-gradient(180deg,rgba(226,196,130,0.75),rgba(212,181,116,0.18)_62%,transparent)] blur-[7px]" />
      {/* lamp */}
      <div className="absolute top-[1%] left-[58%] h-4 w-12 -translate-x-1/2 rounded-b-[14px] bg-[#0c0b08] shadow-[0_10px_40px_12px_rgba(226,196,130,0.45)]" />
      {/* pool of light on the floor */}
      <div className="absolute bottom-[12%] left-[58%] h-[18%] w-[85%] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(226,196,130,0.42),transparent)]" />
      {/* subject: the Adazot mark */}
      <Mark className="absolute bottom-[19%] left-[58%] h-[30%] -translate-x-1/2 text-[#14130f] drop-shadow-[0_0_28px_rgba(226,196,130,0.35)]" />
      {/* tripod silhouette */}
      <svg className="absolute bottom-[10%] left-[14%] h-[34%] text-[#0c0b08]" viewBox="0 0 60 120" fill="currentColor">
        <rect x="18" y="4" width="26" height="16" rx="3" />
        <rect x="42" y="8" width="10" height="8" rx="2" />
        <rect x="28" y="20" width="5" height="26" />
        <path d="M30 46 6 118h4l20-60 20 60h4L31 46z" />
      </svg>
      {/* haze */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_40%_at_58%_45%,rgba(226,196,130,0.08),transparent)]" />
    </div>
  );
}

/** A brand-identity flat-lay: mark, swatches and type. Bottom stays quiet for captions. */
function Moodboard() {
  return (
    <div className="absolute inset-0 bg-[#24221b]">
      <div className="absolute inset-[-10%] grid -rotate-[6deg] grid-cols-6 grid-rows-6 gap-[2.5%] p-[7%] transition-transform duration-[1.2s] ease-out group-hover:-rotate-[3deg]">
        <div className="relative col-span-4 row-span-4 flex items-center justify-center rounded-[6%] bg-olive shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
          <Mark className="h-[52%] text-cream" />
          <span className="absolute bottom-[6%] left-[7%] hidden font-mono text-[0.6rem] tracking-[0.25em] text-cream/60 uppercase lg:block">Primary mark</span>
        </div>
        <div className="relative col-span-2 row-span-2 flex items-center justify-center rounded-[10%] bg-plum shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          <span className="font-serif text-[clamp(2rem,5vw,4rem)] leading-none text-cream italic">Aa</span>
        </div>
        <div className="relative col-span-2 row-span-2 rounded-[10%] bg-gold shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          <span className="absolute top-[12%] left-[12%] font-mono text-[0.55rem] tracking-[0.2em] text-ink/70">#C9A55E</span>
        </div>
        <div className="col-span-6 row-span-2 rounded-[3%] bg-ink-3 shadow-[0_16px_40px_rgba(0,0,0,0.4)]">
          <div className="space-y-[6%] p-[5%] opacity-40">
            <span className="block h-1.5 w-1/3 rounded-full bg-cream/40" />
            <span className="block h-1.5 w-1/2 rounded-full bg-cream/25" />
          </div>
        </div>
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_30%_20%,transparent_40%,rgba(0,0,0,0.45))]" />
    </div>
  );
}

/** A phone with a content grid, plus floating reaction chips (social). */
function Feed() {
  const tiles = [
    "bg-olive",
    "bg-[linear-gradient(135deg,#c9a55e,#8d6f37)]",
    "bg-plum",
    "bg-[linear-gradient(135deg,#efebe2,#cfc6b2)]",
    "bg-[linear-gradient(160deg,#562d3d,#1b1a15)]",
    "bg-gold",
    "bg-[linear-gradient(135deg,#443e20,#6d6436)]",
    "bg-cream",
    "bg-[linear-gradient(135deg,#7a4558,#562d3d)]",
  ];
  return (
    <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_70%_10%,#4a2534_0%,#24221b_55%,#15140f_100%)]">
      <div className="absolute top-1/2 left-[68%] w-[40%] max-w-[240px] min-w-[140px] -translate-x-1/2 -translate-y-[50%] rotate-[8deg]">
        <div className="animate-float rounded-[2rem] border border-cream/15 bg-[#121110] p-2.5 shadow-[0_30px_70px_rgba(0,0,0,0.55)]">
          <div className="overflow-hidden rounded-[1.5rem] bg-[#1d1b16]">
            <div className="flex items-center gap-2 px-3 pt-4 pb-3">
              <span className="flex size-7 items-center justify-center rounded-full bg-olive">
                <Mark className="h-3.5 text-cream" />
              </span>
              <span className="flex-1 space-y-1">
                <span className="block h-1.5 w-2/3 rounded-full bg-cream/40" />
                <span className="block h-1.5 w-1/3 rounded-full bg-cream/20" />
              </span>
            </div>
            <div className="grid grid-cols-3 gap-[2px]">
              {tiles.map((tile, i) => (
                <span key={i} className={cn("aspect-square", tile)} />
              ))}
            </div>
            <div className="h-6" />
          </div>
        </div>
      </div>
      <Chip className="top-[16%] left-[8%]" delay="0.6s">
        <svg viewBox="0 0 24 24" className="size-3.5 text-[#e46f86]" fill="currentColor">
          <path d="M12 20.5s-7.5-4.6-7.5-10.1A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 7.5 2.8c0 5.5-7.5 10.1-7.5 10.1Z" />
        </svg>
        <span className="h-1.5 w-8 rounded-full bg-ink/25" />
      </Chip>
      <Chip className="top-[34%] left-[20%]" delay="1.4s">
        <svg viewBox="0 0 24 24" className="size-3.5 text-olive" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M20 11.5a8 8 0 0 1-11.7 7.1L4 20l1.4-4.1A8 8 0 1 1 20 11.5Z" />
        </svg>
        <span className="h-1.5 w-10 rounded-full bg-ink/25" />
      </Chip>
    </div>
  );
}

function Chip({ className, delay, children }: { className: string; delay: string; children: React.ReactNode }) {
  return (
    <div
      className={cn("animate-float absolute flex items-center gap-2 rounded-full bg-cream px-3 py-2 shadow-[0_14px_30px_rgba(0,0,0,0.35)]", className)}
      style={{ "--delay": delay } as React.CSSProperties}
    >
      {children}
    </div>
  );
}

/** A camera viewfinder: framing guides, REC light and a running timeline. */
function Reel() {
  return (
    <div className="absolute inset-0 bg-[radial-gradient(110%_80%_at_50%_30%,#3a3424_0%,#1f1d17_55%,#121110_100%)]">
      {/* rule of thirds */}
      <div className="absolute inset-y-0 left-1/3 w-px bg-cream/[0.07]" />
      <div className="absolute inset-y-0 left-2/3 w-px bg-cream/[0.07]" />
      <div className="absolute inset-x-0 top-1/3 h-px bg-cream/[0.07]" />
      <div className="absolute inset-x-0 top-2/3 h-px bg-cream/[0.07]" />
      {/* corner brackets */}
      {["top-[5%] left-[5%] border-t-2 border-l-2 border-cream/50", "top-[5%] right-[5%] border-t-2 border-r-2 border-cream/50", "bottom-[5%] left-[5%] border-b-2 border-l-2 border-cream/20", "bottom-[5%] right-[5%] border-b-2 border-r-2 border-cream/20"].map((pos) => (
        <span key={pos} className={cn("absolute size-[8%] min-h-5 min-w-5", pos)} />
      ))}
      {/* subject */}
      <Mark className="absolute top-1/2 left-1/2 h-[26%] -translate-x-1/2 -translate-y-1/2 text-olive/80" />
      <div className="absolute top-1/2 left-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cream/30 bg-ink/40 backdrop-blur-sm">
        <svg viewBox="0 0 24 24" className="ml-1 size-6 text-cream" fill="currentColor">
          <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.4-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
        </svg>
      </div>
      {/* HUD (kept to the top so captions below stay readable) */}
      <div className="absolute inset-x-[12%] top-[10%]">
        <div className="flex items-center justify-between font-mono text-[0.62rem] tracking-[0.18em]">
          <span className="flex items-center gap-2 text-cream/80">
            <span className="animate-blink size-2 rounded-full bg-[#e0474c]" />
            REC
          </span>
          <span className="text-cream/55">00:00:15:08 · 4K</span>
        </div>
        <div className="mt-3 h-[3px] overflow-hidden rounded-full bg-cream/15">
          <div className="animate-progress h-full w-full bg-gold" />
        </div>
      </div>
    </div>
  );
}
