import { Logo } from "@/components/ui/Brand";
import { ArrowUp, ArrowUpRight, Facebook, Instagram, LinkedIn, YouTube } from "@/components/ui/Icons";
import { Container } from "@/components/ui/Section";
import type { FooterContent, LabelsContent, Settings } from "@/lib/content/types";
import { instagramHandle, telUrl, whatsappUrl } from "@/lib/utils";
import type { NavLink } from "./SiteHeader";

export function SiteFooter({
  settings,
  footer,
  labels,
  links,
}: {
  settings: Settings;
  footer: FooterContent;
  labels: LabelsContent;
  links: NavLink[];
}) {
  const whatsapp = whatsappUrl(settings.whatsapp, settings.whatsappMessage);
  const tel = telUrl(settings.phone);
  const socials = [
    { href: settings.instagram, label: "Instagram", icon: Instagram },
    { href: settings.linkedin, label: "LinkedIn", icon: LinkedIn },
    { href: settings.facebook, label: "Facebook", icon: Facebook },
    { href: settings.youtube, label: "YouTube", icon: YouTube },
  ].filter((s) => s.href);
  const tagline = settings.tagline || "Beyond the Ordinary";
  const [first, ...rest] = tagline.split(" ");

  return (
    <footer data-theme="dark" className="relative overflow-hidden bg-[#141413] pt-20 pb-10 text-cream sm:pt-28">
      <Container>
        {/* Oversized sign-off */}
        <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <p data-reveal className="font-serif text-[clamp(3.4rem,11vw,10.5rem)] leading-[0.86] tracking-[-0.02em]">
            {first}
            <br />
            <span className="text-sage-soft italic">{rest.join(" ")}.</span>
          </p>
          <a
            href="#contact"
            data-quote=""
            data-magnetic
            className="group flex size-36 shrink-0 flex-col items-center justify-center gap-1 self-start rounded-full bg-sage-soft text-center text-[0.95rem] font-extrabold text-ink transition-colors hover:bg-cream sm:size-44 lg:self-end"
          >
            {labels.footerCta}
            <ArrowUpRight size={22} className="transition-transform duration-500 group-hover:rotate-45" />
          </a>
        </div>

        <div className="mt-16 grid gap-12 border-t border-line-dark pt-14 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo variant="white" src={settings.logoLight.src} alt={settings.businessName} className="h-12 w-auto opacity-90" />
            {footer.blurb ? <p className="mt-5 font-serif text-2xl text-cream/90">{footer.blurb}</p> : null}
            {footer.servicesLine ? <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-muted-dark">{footer.servicesLine}</p> : null}
            {socials.length ? (
              <ul className="mt-6 flex gap-2">
                {socials.map(({ href, label, icon: Icon }) => (
                  <li key={label}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-11 items-center justify-center rounded-full border border-line-dark text-cream/80 transition-colors hover:border-sage-soft hover:bg-sage-soft hover:text-ink"
                    >
                      <Icon size={18} />
                      <span className="sr-only">{label} (opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <h2 className="text-[0.68rem] font-bold tracking-[0.26em] text-sage-soft uppercase">{labels.footerLinksHeading}</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[0.97rem] text-cream/80 sm:grid-cols-1">
              {links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="transition-colors hover:text-sage-soft">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h2 className="text-[0.68rem] font-bold tracking-[0.26em] text-sage-soft uppercase">{labels.footerContactHeading}</h2>
            <ul className="mt-5 space-y-3 text-[0.97rem] text-cream/80">
              {tel ? (
                <li>
                  <a href={tel} className="transition-colors hover:text-sage-soft">
                    {settings.phone}
                  </a>
                </li>
              ) : null}
              {whatsapp ? (
                <li>
                  <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sage-soft">
                    {labels.footerWhatsapp}
                  </a>
                </li>
              ) : null}
              {settings.email ? (
                <li>
                  <a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-sage-soft">
                    {settings.email}
                  </a>
                </li>
              ) : null}
              {settings.instagram ? (
                <li>
                  <a href={settings.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-sage-soft">
                    {instagramHandle(settings.instagram)}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line-dark pt-8 text-xs text-muted-dark sm:flex-row sm:items-center sm:justify-between">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span>
              © {new Date().getFullYear()} {settings.businessName}. {labels.footerRights}
            </span>
            {settings.privacyUrl ? (
              <a href={settings.privacyUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:text-cream hover:underline">
                {labels.footerPrivacy}
              </a>
            ) : null}
          </p>
          <a href="#home" className="group inline-flex items-center gap-2 self-start font-semibold text-cream/80 hover:text-cream sm:self-auto">
            {labels.footerBackToTop}
            <span className="flex size-8 items-center justify-center rounded-full border border-line-dark transition-transform duration-300 group-hover:-translate-y-1">
              <ArrowUp size={14} />
            </span>
          </a>
        </div>
      </Container>
    </footer>
  );
}
