import { Mark } from "@/components/ui/Brand";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 text-center">
      <Mark className="pointer-events-none absolute h-[80vh] text-olive/[0.05]" />
      <p className="font-mono text-xs tracking-[0.3em] text-plum uppercase">404</p>
      <h1 className="mt-4 font-display text-5xl font-extrabold tracking-[-0.045em] sm:text-6xl">
        Off the <em className="font-serif font-normal italic">map</em>.
      </h1>
      <p className="mt-4 max-w-[40ch] text-muted">This page doesn&apos;t exist — but the route back is short.</p>
      <ButtonLink href="/" variant="dark" className="mt-8">
        Back to the homepage
      </ButtonLink>
    </main>
  );
}
