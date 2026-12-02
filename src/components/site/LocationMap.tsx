import { buttonClasses } from "@/components/ui/Button";
import { ArrowUpRight, MapPin } from "@/components/ui/Icons";
import type { Settings } from "@/lib/content/types";
import { Placeholder } from "./Placeholder";

/**
 * Map embed: the official Google Maps Embed API when GOOGLE_MAPS_EMBED_API_KEY
 * is set, otherwise Google's key-less embed. It looks up “Map search text”
 * (or the address). Nothing to show yet → a clearly marked placeholder.
 */
function mapEmbedUrl(query: string): string | null {
  if (!query) return null;
  const key = process.env.GOOGLE_MAPS_EMBED_API_KEY;
  if (key) return `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(key)}&q=${encodeURIComponent(query)}&zoom=15`;
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=15&output=embed`;
}

export function LocationMap({ settings, heading, label, directionsLabel }: { settings: Settings; heading: string; label: string; directionsLabel: string }) {
  const query = (settings.mapQuery || settings.address).replace(/\s+/g, " ").trim();
  const embed = mapEmbedUrl(query);
  const directions = query ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}` : null;

  return (
    <div data-reveal="clip" className="relative overflow-hidden rounded-[30px] bg-ink-3 ring-1 ring-cream/10">
      <div className="relative h-[340px] sm:h-[460px] lg:h-[520px]">
        {embed ? (
          <iframe
            src={embed}
            title={`Map showing the location of ${settings.businessName}`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="absolute inset-0 size-full border-0 [filter:grayscale(0.45)_sepia(0.12)_contrast(1.02)] transition-[filter] duration-700 hover:[filter:none]"
          />
        ) : (
          <MapPlaceholder />
        )}
      </div>

      <div
        data-theme="light"
        className="relative m-3 rounded-[24px] bg-paper p-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:absolute sm:top-6 sm:right-6 sm:m-0 sm:w-[min(380px,calc(100%-3rem))] sm:p-8"
      >
        <p className="text-[0.7rem] font-bold tracking-[0.22em] text-sage-deep uppercase">{label}</p>
        {heading ? <h3 className="mt-3 font-serif text-[2.2rem] leading-none">{heading}</h3> : null}
        <div className="mt-5 flex gap-3 text-[0.95rem] leading-relaxed text-muted">
          <MapPin size={18} className="mt-1 shrink-0 text-sage-deep" />
          {settings.address ? (
            <address className="whitespace-pre-line not-italic">{settings.address}</address>
          ) : (
            <Placeholder>Address: add it in Admin › Business details</Placeholder>
          )}
        </div>
        {settings.hours ? <p className="mt-3 pl-7 text-[0.9rem] whitespace-pre-line text-muted">{settings.hours}</p> : null}
        {directions ? (
          <a href={directions} target="_blank" rel="noopener noreferrer" className={buttonClasses("dark", "md", "mt-7")}>
            {directionsLabel}
            <ArrowUpRight size={14} />
            <span className="sr-only">(opens Google Maps in a new tab)</span>
          </a>
        ) : null}
      </div>
    </div>
  );
}

function MapPlaceholder() {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
      <svg aria-hidden="true" className="absolute inset-0 size-full text-cream/[0.07]" preserveAspectRatio="xMidYMid slice" viewBox="0 0 800 420">
        <g fill="none" stroke="currentColor" strokeWidth="14" strokeLinecap="round">
          <path d="M-20 300 C 180 260, 260 120, 420 140 S 700 60, 840 90" />
          <path d="M120 -20 L 220 440" />
          <path d="M560 -20 C 520 120, 640 260, 600 440" />
        </g>
        <g fill="none" stroke="currentColor" strokeWidth="4">
          <path d="M-20 80 L 840 200" />
          <path d="M-20 380 L 840 330" />
          <path d="M340 -20 L 380 440" />
          <path d="M720 -20 L 700 440" />
        </g>
      </svg>
      <div className="relative flex flex-col items-center gap-4 px-6 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-sage text-ink shadow-[0_0_0_10px_rgba(154,165,138,0.18)]">
          <MapPin size={22} />
        </span>
        <Placeholder>Map appears once an address is added in Admin</Placeholder>
      </div>
    </div>
  );
}
