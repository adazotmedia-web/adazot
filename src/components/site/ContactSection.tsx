import type { ReactNode } from "react";
import { AccentText } from "@/components/ui/AccentText";
import { ButtonIcon, ButtonLink } from "@/components/ui/Button";
import { ArrowUpRight, Instagram, Mail, MapPin, Phone } from "@/components/ui/Icons";
import { Container, Eyebrow } from "@/components/ui/Section";
import type { ContactContent, LabelsContent, Settings } from "@/lib/content/types";
import { discoveryLink, instagramHandle, telUrl } from "@/lib/utils";
import { ContactForm } from "./ContactForm";
import { LocationMap } from "./LocationMap";

export function ContactSection({
  contact,
  settings,
  labels,
}: {
  contact: ContactContent;
  settings: Settings;
  labels: LabelsContent;
}) {
  const tel = telUrl(settings.phone);
  const discovery = discoveryLink(settings.bookingUrl);
  const mapsUrl = settings.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((settings.mapQuery || settings.address).replace(/\s+/g, " "))}` : "";

  const rows: { icon: ReactNode; label: string; value: string; href: string; external?: boolean }[] = [];
  if (tel) rows.push({ icon: <Phone size={18} />, label: labels.contactCall, value: settings.phone, href: tel });
  if (settings.email) rows.push({ icon: <Mail size={18} />, label: labels.contactEmail, value: settings.email, href: `mailto:${settings.email}` });
  if (settings.instagram) rows.push({ icon: <Instagram size={18} />, label: labels.contactInstagram, value: instagramHandle(settings.instagram), href: settings.instagram, external: true });
  if (mapsUrl) rows.push({ icon: <MapPin size={18} />, label: labels.contactStudio, value: settings.address.replace(/\n+/g, " "), href: mapsUrl, external: true });

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      data-theme="dark"
      className="relative isolate overflow-hidden bg-ink pt-24 pb-12 text-cream sm:pt-32"
    >
      <div aria-hidden="true" className="pointer-events-none absolute -top-40 -left-40 -z-10 size-[44rem] rounded-full bg-plum/40 blur-[160px]" />
      <div aria-hidden="true" className="pointer-events-none absolute right-[-10%] bottom-[20%] -z-10 size-[36rem] rounded-full bg-sage/15 blur-[140px]" />

      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div data-reveal>
              {contact.eyebrow ? (
                <Eyebrow index="06" tone="dark">
                  {contact.eyebrow}
                </Eyebrow>
              ) : null}
              <h2 id="contact-heading" className="mt-6 font-serif text-[clamp(2.8rem,6.2vw,5.4rem)] leading-[0.94] tracking-[-0.015em]">
                <AccentText text={contact.heading} accentClassName="text-rose" />
              </h2>
              {contact.body ? <p className="mt-7 max-w-[40ch] text-[1.08rem] leading-relaxed text-muted-dark">{contact.body}</p> : null}
            </div>

            {contact.discoveryCta ? (
              <div data-reveal className="mt-9">
                <span data-magnetic className="inline-flex">
                  <ButtonLink
                    href={discovery.href}
                    {...(discovery.external ? { target: "_blank", rel: "noopener noreferrer" } : { "data-quote-interest": "Free discovery call" })}
                    variant="light"
                    size="lg"
                  >
                    {contact.discoveryCta}
                    <ButtonIcon>
                      <ArrowUpRight size={16} />
                    </ButtonIcon>
                  </ButtonLink>
                </span>
              </div>
            ) : null}

            {rows.length ? (
              <ul data-reveal className="mt-12 border-t border-line-dark">
                {rows.map((row) => (
                  <li key={row.href} className="border-b border-line-dark">
                    <a
                      href={row.href}
                      {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      className="group flex items-center gap-4 py-4 transition-colors hover:text-sage-soft"
                    >
                      <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-dark text-sage-soft transition-colors group-hover:border-sage-soft group-hover:bg-sage-soft group-hover:text-ink">
                        {row.icon}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[0.64rem] font-bold tracking-[0.22em] text-muted-dark uppercase">{row.label}</span>
                        <span className="mt-0.5 block text-[1rem] font-semibold break-words text-cream/90 group-hover:text-sage-soft">{row.value}</span>
                      </span>
                      <ArrowUpRight size={16} className="shrink-0 text-muted-dark transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-sage-soft" />
                      {row.external ? <span className="sr-only">(opens in a new tab)</span> : null}
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <div className="lg:col-span-7" data-reveal style={{ "--reveal-delay": "120ms" } as React.CSSProperties}>
            <ContactForm
              title={contact.formTitle}
              intro={contact.formIntro}
              consentText={contact.consentText}
              submitLabel={contact.submitLabel || "Send My Inquiry"}
              successTitle={contact.successTitle}
              successBody={contact.successBody}
              privacyUrl={settings.privacyUrl}
              labels={labels}
            />
          </div>
        </div>

        <div className="mt-20 sm:mt-28">
          <LocationMap settings={settings} heading={contact.mapHeading} label={labels.mapLabel} directionsLabel={labels.mapDirections} />
        </div>
      </Container>
    </section>
  );
}
