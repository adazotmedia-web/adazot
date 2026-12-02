/**
 * Shape of everything the owner can edit from /admin.
 * The editor UI and the server-side validation are both driven by
 * `schema.ts`; keep the two in sync when adding a field.
 */

export type MediaKind = "image" | "video";

/** A reference to an image or video. Empty `src` means "use the built-in art". */
export interface MediaRef {
  src: string;
  type: MediaKind | "";
  alt: string;
  /** Still frame shown before a video loads (image path). */
  poster: string;
}

export interface Settings {
  businessName: string;
  tagline: string;
  location: string;
  seoTitle: string;
  seoDescription: string;
  email: string;
  phone: string;
  whatsapp: string;
  whatsappMessage: string;
  whatsappFloat: boolean;
  bookingUrl: string;
  privacyUrl: string;
  address: string;
  hours: string;
  mapQuery: string;
  instagram: string;
  linkedin: string;
  facebook: string;
  youtube: string;
  /** Logo for light backgrounds (header). Empty = built-in Adazot logo. */
  logo: MediaRef;
  /** Logo for dark backgrounds (menu, footer). Empty = built-in white logo. */
  logoLight: MediaRef;
  /** Image shown when the site is shared on WhatsApp, LinkedIn, etc. */
  shareImage: MediaRef;
}

/** Small interface copy: buttons, labels, placeholders and hints. */
export interface LabelsContent {
  navHome: string;
  navAbout: string;
  navServices: string;
  navWork: string;
  navProcess: string;
  navPackages: string;
  navContact: string;
  headerCta: string;
  menuCall: string;
  menuChat: string;
  menuEmail: string;
  heroWatch: string;
  heroScroll: string;
  tapesPause: string;
  tapesPlay: string;
  aboutPanelLabel: string;
  aboutPanelHeading: string;
  serviceLink: string;
  workSwipeHint: string;
  workReelBadge: string;
  workViewBadge: string;
  workLightboxCta: string;
  contactCall: string;
  contactEmail: string;
  contactInstagram: string;
  contactStudio: string;
  formName: string;
  formCompany: string;
  formEmail: string;
  formPhone: string;
  formPhonePlaceholder: string;
  formMessage: string;
  formMessagePlaceholder: string;
  formSending: string;
  formSendAnother: string;
  mapLabel: string;
  mapDirections: string;
  footerCta: string;
  footerLinksHeading: string;
  footerContactHeading: string;
  footerWhatsapp: string;
  footerRights: string;
  footerPrivacy: string;
  footerBackToTop: string;
  whatsappTooltip: string;
}

export interface HeroReel {
  title: string;
  label: string;
  /** Silent loop shown in the hero. */
  media: MediaRef;
  /** Optional full version with sound, opened by "Watch". */
  sound: MediaRef;
}

export interface HeroContent {
  eyebrow: string;
  heading: string;
  body: string;
  primaryCta: string;
  secondaryCta: string;
  meta: string;
  clip: MediaRef;
  reels: HeroReel[];
}

export interface MarqueeContent {
  items: { text: string }[];
}

export interface AboutContent {
  eyebrow: string;
  heading: string;
  body: string;
  primaryCta: string;
}

export interface ServiceItem {
  title: string;
  description: string;
  tags: string;
}

export interface ServicesContent {
  eyebrow: string;
  heading: string;
  body: string;
  items: ServiceItem[];
}

export interface WorkItem {
  title: string;
  client: string;
  industry: string;
  service: string;
  summary: string;
  /** Cover image or video (the first slide). */
  media: MediaRef;
  sound: MediaRef;
  /** Further frames of the same post; when present the card becomes a carousel. */
  slides: { media: MediaRef }[];
}

export interface WorkContent {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  items: WorkItem[];
}

/** “How we work” — numbered steps on a timeline. */
export interface ProcessContent {
  eyebrow: string;
  heading: string;
  steps: { title: string; text: string }[];
}

export interface PackageFeature {
  tag: string;
  text: string;
}

export interface PackageItem {
  name: string;
  tagline: string;
  badge: string;
  features: PackageFeature[];
}

export interface PackagesContent {
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  /** Line under the cards, e.g. “Need something in between?…”. */
  customNote: string;
  /** Small print under that line. */
  note: string;
  items: PackageItem[];
}

export interface ContactContent {
  eyebrow: string;
  heading: string;
  body: string;
  discoveryCta: string;
  formTitle: string;
  formIntro: string;
  consentText: string;
  submitLabel: string;
  successTitle: string;
  successBody: string;
  mapHeading: string;
}

export interface FooterContent {
  blurb: string;
  servicesLine: string;
}

export interface SiteContent {
  settings: Settings;
  hero: HeroContent;
  marquee: MarqueeContent;
  about: AboutContent;
  services: ServicesContent;
  work: WorkContent;
  process: ProcessContent;
  packages: PackagesContent;
  contact: ContactContent;
  footer: FooterContent;
  labels: LabelsContent;
}

export type SectionKey = keyof SiteContent;
