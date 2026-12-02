import { About } from "@/components/site/About";
import { ContactSection } from "@/components/site/ContactSection";
import { Hero } from "@/components/site/Hero";
import { MediaLightbox } from "@/components/site/MediaLightbox";
import { Packages } from "@/components/site/Packages";
import { Process } from "@/components/site/Process";
import { ScrollEffects } from "@/components/site/ScrollEffects";
import { Services } from "@/components/site/Services";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader, type NavLink } from "@/components/site/SiteHeader";
import { Tapes } from "@/components/site/Tapes";
import { WhatsAppFloat } from "@/components/site/WhatsAppFloat";
import { Work } from "@/components/site/Work";
import { getContent } from "@/lib/content/repo";
import type { LabelsContent, SiteContent } from "@/lib/content/types";
import { siteUrl, telUrl, whatsappUrl } from "@/lib/utils";

// Statically rendered, refreshed instantly when the owner saves in /admin
// (revalidatePath) and at most every 60 s otherwise.
export const revalidate = 60;

// Page order from the client brief; the link text is edited in Admin → Buttons & labels.
function navLinks(labels: LabelsContent): NavLink[] {
  return [
    { href: "#home", label: labels.navHome },
    { href: "#about", label: labels.navAbout },
    { href: "#services", label: labels.navServices },
    { href: "#work", label: labels.navWork },
    { href: "#process", label: labels.navProcess },
    { href: "#packages", label: labels.navPackages },
    { href: "#contact", label: labels.navContact },
  ].filter((link) => link.label);
}

const FOOTER_HREFS = ["#about", "#services", "#work", "#packages", "#contact"];

export default async function HomePage() {
  const content = await getContent();
  const { settings } = content;
  const whatsapp = whatsappUrl(settings.whatsapp, settings.whatsappMessage);
  const disciplines = content.marquee.items.map((i) => i.text).filter(Boolean);
  const { labels } = content;
  const nav = navLinks(labels);

  return (
    <div className="grain overflow-x-clip">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[80] focus:rounded-full focus:bg-ink focus:px-5 focus:py-3 focus:text-sm focus:text-cream"
      >
        Skip to content
      </a>
      <SiteHeader
        links={nav}
        businessName={settings.businessName}
        labels={labels}
        logoSrc={settings.logo.src}
        logoLightSrc={settings.logoLight.src}
        email={settings.email}
        phoneHref={telUrl(settings.phone)}
        whatsappHref={whatsapp}
      />

      <main id="main">
        <Hero hero={content.hero} settings={settings} labels={labels} />
        <Tapes items={disciplines} pauseLabel={labels.tapesPause} playLabel={labels.tapesPlay} />
        <About about={content.about} disciplines={disciplines} settings={settings} labels={labels} />
        <Services services={content.services} labels={labels} />
        <Work work={content.work} labels={labels} />
        <Process process={content.process} />
        <Packages packages={content.packages} />
        <ContactSection contact={content.contact} settings={settings} labels={labels} />
      </main>

      <SiteFooter settings={settings} footer={content.footer} labels={labels} links={nav.filter((l) => FOOTER_HREFS.includes(l.href))} />
      {whatsapp && settings.whatsappFloat ? <WhatsAppFloat href={whatsapp} tooltip={labels.whatsappTooltip} businessName={settings.businessName} /> : null}
      <MediaLightbox ctaLabel={labels.workLightboxCta} />
      <ScrollEffects />
      <StructuredData content={content} />
    </div>
  );
}

/** schema.org data for search engines — only facts the owner has entered. */
function StructuredData({ content }: { content: SiteContent }) {
  const { settings } = content;
  const url = siteUrl();
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: settings.businessName,
    description: settings.seoDescription,
    url,
    logo: settings.logo.src ? new URL(settings.logo.src, url).toString() : `${url}/brand/logo-color.png`,
    slogan: settings.tagline || undefined,
    email: settings.email || undefined,
    telephone: settings.phone || undefined,
    address: settings.address ? { "@type": "PostalAddress", streetAddress: settings.address.replace(/\n+/g, " ") } : undefined,
    openingHours: settings.hours || undefined,
    sameAs: [settings.instagram, settings.linkedin, settings.facebook, settings.youtube].filter(Boolean),
    makesOffer: content.services.items.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.title } })),
  };

  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped cannot break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
