import { Container, SectionHeader } from "@/components/ui/Section";
import type { ProcessContent } from "@/lib/content/types";
import { cn, pad2 } from "@/lib/utils";

const COLS: Record<number, string> = {
  2: "lg:grid-cols-2",
  3: "lg:grid-cols-3",
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

/**
 * “How we work”: numbered steps on a timeline. Horizontal on desktop (the
 * rule draws itself in), a vertical track on phones and tablets.
 */
export function Process({ process }: { process: ProcessContent }) {
  const steps = process.steps.filter((s) => s.title);
  if (!steps.length) return null;

  return (
    <section id="process" aria-labelledby="process-heading" className="relative py-24 sm:py-32">
      <Container>
        <SectionHeader id="process-heading" index="04" eyebrow={process.eyebrow} heading={process.heading} />

        <div className="relative mt-14 lg:mt-24">
          <span aria-hidden="true" data-reveal="line" className="absolute inset-x-0 top-[5px] hidden h-px bg-plum/40 lg:block" />
          <ol className={cn("relative grid gap-y-12 lg:gap-x-8", COLS[steps.length] ?? COLS[4])}>
            {steps.map((step, i) => (
              <li
                key={i}
                data-reveal
                style={{ "--reveal-delay": `${150 + i * 140}ms` } as React.CSSProperties}
                className="group relative pl-11 lg:pl-0"
              >
                {/* Vertical track to the next step (phones/tablets only). */}
                {i < steps.length - 1 ? (
                  <span aria-hidden="true" className="absolute top-6 -bottom-[4.5rem] left-[5px] w-px bg-plum/30 lg:hidden" />
                ) : null}
                <span
                  aria-hidden="true"
                  className="absolute top-6 left-0 block size-[11px] rounded-full bg-plum ring-[5px] ring-cream transition-[scale] duration-500 group-hover:scale-125 lg:static"
                />
                <p
                  aria-hidden="true"
                  className="text-[clamp(3.6rem,7vw,5.6rem)] leading-none font-extrabold tracking-[-0.06em] text-ink/15 tabular-nums transition-colors duration-500 group-hover:text-plum/40 lg:mt-8"
                >
                  {pad2(i + 1)}
                </p>
                <h3 className="mt-4 text-2xl font-extrabold tracking-[-0.025em] lg:mt-6">{step.title}</h3>
                {step.text ? <p className="mt-3 max-w-[34ch] text-[0.95rem] leading-relaxed text-muted md:max-w-[46ch] lg:max-w-[34ch]">{step.text}</p> : null}
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
