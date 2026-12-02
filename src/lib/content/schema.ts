import type { SectionKey } from "./types";

/**
 * One schema drives both the admin editor (what inputs to render) and the
 * server-side validation (what is allowed to be saved). Add a field here,
 * add it to `types.ts` and `defaults.ts`, and it appears in the CMS.
 */

export type TextFormat = "plain" | "email" | "phone" | "url" | "number";

interface BaseField {
  key: string;
  label: string;
  help?: string;
}

export interface TextField extends BaseField {
  kind: "text";
  max: number;
  format?: TextFormat;
  placeholder?: string;
  required?: boolean;
}

export interface TextareaField extends BaseField {
  kind: "textarea";
  max: number;
  rows?: number;
  placeholder?: string;
  required?: boolean;
}

export interface ToggleField extends BaseField {
  kind: "toggle";
}

/** Not a value — just a sub-heading that groups the fields below it in the editor. */
export interface HeadingField extends BaseField {
  kind: "heading";
}

export interface MediaField extends BaseField {
  kind: "media";
  accept: "image" | "video" | "any";
}

export interface ListField extends BaseField {
  kind: "list";
  itemLabel: string;
  /** Field used as the collapsed title of each item. */
  titleKey?: string;
  min: number;
  max: number;
  fields: FieldDef[];
}

export type FieldDef = TextField | TextareaField | ToggleField | HeadingField | MediaField | ListField;

export interface SectionDef {
  key: SectionKey;
  label: string;
  description: string;
  fields: FieldDef[];
}

const ACCENT_HELP = "Wrap words in *asterisks* for the italic accent style. Press Enter for a line break.";

const eyebrow: TextField = { kind: "text", key: "eyebrow", label: "Small label", max: 48, help: "Shown above the heading." };
const heading = (max = 120): TextareaField => ({ kind: "textarea", key: "heading", label: "Heading", max, rows: 2, help: ACCENT_HELP, required: true });
const body = (max = 400): TextareaField => ({ kind: "textarea", key: "body", label: "Intro text", max, rows: 3 });
const soundHelp = "Optional full version with sound, played when someone taps “Watch”. Leave empty to play the loop.";

export const CONTENT_SECTIONS: SectionDef[] = [
  {
    key: "hero",
    label: "Hero",
    description: "The first screen: headline, buttons and the two reels.",
    fields: [
      eyebrow,
      {
        kind: "textarea",
        key: "heading",
        label: "Headline",
        max: 120,
        rows: 2,
        required: true,
        help: "First line = the big statement, second line = the smaller subtitle. Type [clip] where the small inline video should sit, and wrap words in *asterisks* for the italic accent.",
      },
      body(320),
      { kind: "text", key: "primaryCta", label: "Main button", max: 32, required: true, help: "Scrolls to the inquiry form." },
      { kind: "text", key: "secondaryCta", label: "Second button", max: 32, help: "Scrolls to Our Work." },
      { kind: "text", key: "meta", label: "Small line under the buttons", max: 60 },
      { kind: "media", key: "clip", label: "Inline headline clip", accept: "video", help: "A short, silent, wide clip (about 2:1) shown inside the headline where you typed [clip]." },
      {
        kind: "list",
        key: "reels",
        label: "Hero reels",
        itemLabel: "Reel",
        titleKey: "title",
        min: 1,
        max: 2,
        help: "Vertical (9:16) videos work best. The first one is shown in front.",
        fields: [
          { kind: "text", key: "title", label: "Title", max: 48, required: true },
          { kind: "text", key: "label", label: "Label", max: 24, placeholder: "Event reel" },
          { kind: "media", key: "media", label: "Reel video or photo", accept: "any", help: "Plays silently on a loop. A vertical 9:16 video works best; a photo is shown as a still card." },
          { kind: "media", key: "sound", label: "Full video with sound", accept: "video", help: soundHelp },
        ],
      },
    ],
  },
  {
    key: "marquee",
    label: "Moving bands",
    description: "The two crossing bands of words under the hero.",
    fields: [
      {
        kind: "list",
        key: "items",
        label: "Words",
        itemLabel: "Word",
        titleKey: "text",
        min: 2,
        max: 10,
        fields: [{ kind: "text", key: "text", label: "Text", max: 28, required: true }],
      },
    ],
  },
  {
    key: "about",
    label: "About",
    description: "A short introduction to Adazot.",
    fields: [
      eyebrow,
      heading(90),
      { kind: "textarea", key: "body", label: "Body", max: 600, rows: 5, help: "The words light up one by one as visitors scroll." },
      { kind: "text", key: "primaryCta", label: "Button", max: 32, help: "Scrolls to the inquiry form. Leave empty to hide." },
    ],
  },
  {
    key: "services",
    label: "Services",
    description: "The service panels. Each one links to the inquiry form.",
    fields: [
      eyebrow,
      heading(90),
      body(260),
      {
        kind: "list",
        key: "items",
        label: "Services",
        itemLabel: "Service",
        titleKey: "title",
        min: 1,
        max: 6,
        fields: [
          { kind: "text", key: "title", label: "Title", max: 40, required: true },
          { kind: "textarea", key: "description", label: "Description", max: 200, rows: 2 },
          { kind: "text", key: "tags", label: "Tags", max: 90, help: "Comma separated, e.g. “Reels, Social graphics”." },
        ],
      },
    ],
  },
  {
    key: "work",
    label: "Our Work",
    description: "Portfolio cards. Only publish work you have the client's permission to show.",
    fields: [
      eyebrow,
      heading(80),
      body(260),
      { kind: "text", key: "ctaLabel", label: "Button label", max: 32 },
      {
        kind: "list",
        key: "items",
        label: "Projects",
        itemLabel: "Project",
        titleKey: "title",
        min: 1,
        max: 9,
        fields: [
          { kind: "text", key: "title", label: "Project name", max: 60, required: true },
          { kind: "text", key: "client", label: "Client", max: 48, help: "Leave empty if the client hasn't approved being named." },
          { kind: "text", key: "industry", label: "Industry", max: 40 },
          { kind: "text", key: "service", label: "Service provided", max: 40 },
          { kind: "textarea", key: "summary", label: "Challenge / approach", max: 220, rows: 2 },
          { kind: "media", key: "media", label: "Image or video", accept: "any", help: "The cover — the first slide people see." },
          { kind: "media", key: "sound", label: "Full video with sound (optional)", accept: "video", help: soundHelp },
          {
            kind: "list",
            key: "slides",
            label: "More slides (carousel)",
            itemLabel: "Slide",
            min: 0,
            max: 9,
            help: "Other frames of the same post. Add at least one and the card becomes a swipeable carousel.",
            fields: [{ kind: "media", key: "media", label: "Image or video", accept: "any" }],
          },
        ],
      },
    ],
  },
  {
    key: "process",
    label: "How we work",
    description: "Your process, shown as numbered steps on a timeline.",
    fields: [
      eyebrow,
      heading(90),
      {
        kind: "list",
        key: "steps",
        label: "Steps",
        itemLabel: "Step",
        titleKey: "title",
        min: 2,
        max: 6,
        fields: [
          { kind: "text", key: "title", label: "Title", max: 30, required: true },
          { kind: "textarea", key: "text", label: "Text", max: 200, rows: 2 },
        ],
      },
    ],
  },
  {
    key: "packages",
    label: "Packages",
    description: "Package cards. Prices are never shown — visitors request a proposal.",
    fields: [
      eyebrow,
      heading(80),
      body(260),
      { kind: "text", key: "ctaLabel", label: "Button label", max: 40, required: true },
      { kind: "textarea", key: "customNote", label: "Line under the cards", max: 120, rows: 2, help: ACCENT_HELP },
      { kind: "textarea", key: "note", label: "Small print", max: 240, rows: 2 },
      {
        kind: "list",
        key: "items",
        label: "Packages",
        itemLabel: "Package",
        titleKey: "name",
        min: 1,
        max: 4,
        fields: [
          { kind: "text", key: "name", label: "Name", max: 30, required: true },
          { kind: "text", key: "tagline", label: "Who it's for", max: 60 },
          { kind: "text", key: "badge", label: "Badge", max: 20, help: "Optional. Only use claims you can support." },
          {
            kind: "list",
            key: "features",
            label: "What's included",
            itemLabel: "Item",
            titleKey: "text",
            min: 0,
            max: 12,
            fields: [
              { kind: "text", key: "tag", label: "Short tag", max: 14 },
              { kind: "text", key: "text", label: "Description", max: 80, required: true },
            ],
          },
        ],
      },
    ],
  },
  {
    key: "contact",
    label: "Contact & form",
    description: "The inquiry form, its messages and the map heading.",
    fields: [
      eyebrow,
      heading(90),
      body(320),
      { kind: "text", key: "discoveryCta", label: "Discovery call button", max: 40, help: "Opens your booking link (Business details) or pre-fills the form." },
      { kind: "text", key: "formTitle", label: "Form title", max: 40, required: true },
      { kind: "textarea", key: "formIntro", label: "Form intro", max: 200, rows: 2 },
      { kind: "textarea", key: "consentText", label: "Consent checkbox text", max: 240, rows: 2, required: true, help: "A link to your privacy policy is added automatically once set in Business details." },
      { kind: "text", key: "submitLabel", label: "Submit button", max: 32, required: true },
      { kind: "text", key: "successTitle", label: "Thank-you title", max: 60, required: true },
      { kind: "textarea", key: "successBody", label: "Thank-you message", max: 300, rows: 2 },
      { kind: "text", key: "mapHeading", label: "Map heading", max: 40 },
    ],
  },
  {
    key: "footer",
    label: "Footer",
    description: "The very bottom of the page.",
    fields: [
      { kind: "text", key: "blurb", label: "Sign-off line", max: 80 },
      { kind: "text", key: "servicesLine", label: "Services line", max: 120 },
    ],
  },
  {
    key: "labels",
    label: "Buttons & labels",
    description: "All the small text: menu items, buttons, form labels, placeholders and badges.",
    fields: [
      { kind: "heading", key: "_nav", label: "Navigation & header" },
      { kind: "text", key: "navHome", label: "Menu: Home", max: 24 },
      { kind: "text", key: "navAbout", label: "Menu: About", max: 24 },
      { kind: "text", key: "navServices", label: "Menu: Services", max: 24 },
      { kind: "text", key: "navWork", label: "Menu: Our Work", max: 24 },
      { kind: "text", key: "navProcess", label: "Menu: How we work", max: 24 },
      { kind: "text", key: "navPackages", label: "Menu: Packages", max: 24 },
      { kind: "text", key: "navContact", label: "Menu: Contact", max: 24 },
      { kind: "text", key: "headerCta", label: "Header button", max: 24, help: "Scrolls to the inquiry form." },
      { kind: "text", key: "menuCall", label: "Mobile menu: call button", max: 16 },
      { kind: "text", key: "menuChat", label: "Mobile menu: WhatsApp button", max: 16 },
      { kind: "text", key: "menuEmail", label: "Mobile menu: email button", max: 16 },
      { kind: "heading", key: "_hero", label: "Hero" },
      { kind: "text", key: "heroWatch", label: "Reel button", max: 32, help: "Opens the full reel with sound." },
      { kind: "text", key: "heroScroll", label: "Scroll hint", max: 20 },
      { kind: "heading", key: "_tapes", label: "Moving bands" },
      { kind: "text", key: "tapesPause", label: "Pause button", max: 24, help: "Stops the two scrolling bands (needed for accessibility)." },
      { kind: "text", key: "tapesPlay", label: "Play button", max: 24 },
      { kind: "heading", key: "_about", label: "About panel" },
      { kind: "text", key: "aboutPanelLabel", label: "Panel label", max: 32 },
      { kind: "textarea", key: "aboutPanelHeading", label: "Panel heading", max: 60, rows: 2, help: "The rotating service words appear after this text. Press Enter for a line break." },
      { kind: "heading", key: "_services", label: "Services & work" },
      { kind: "text", key: "serviceLink", label: "Service link", max: 36 },
      { kind: "text", key: "workSwipeHint", label: "Swipe hint (phones)", max: 36 },
      { kind: "text", key: "workReelBadge", label: "Video badge", max: 16 },
      { kind: "text", key: "workViewBadge", label: "Hover badge on photos", max: 16 },
      { kind: "text", key: "workLightboxCta", label: "Button in the project viewer", max: 36 },
      { kind: "heading", key: "_contact", label: "Contact details" },
      { kind: "text", key: "contactCall", label: "Phone row", max: 20 },
      { kind: "text", key: "contactEmail", label: "Email row", max: 20 },
      { kind: "text", key: "contactInstagram", label: "Instagram row", max: 20 },
      { kind: "text", key: "contactStudio", label: "Address row", max: 20 },
      { kind: "text", key: "mapLabel", label: "Map card label", max: 24 },
      { kind: "text", key: "mapDirections", label: "Directions button", max: 28 },
      { kind: "heading", key: "_form", label: "Inquiry form" },
      { kind: "text", key: "formName", label: "Name field", max: 40 },
      { kind: "text", key: "formCompany", label: "Business / brand field", max: 40 },
      { kind: "text", key: "formEmail", label: "Email field", max: 40 },
      { kind: "text", key: "formPhone", label: "Phone field", max: 40 },
      { kind: "text", key: "formPhonePlaceholder", label: "Phone placeholder", max: 30 },
      { kind: "text", key: "formMessage", label: "Details field", max: 40 },
      { kind: "text", key: "formMessagePlaceholder", label: "Details placeholder", max: 90 },
      { kind: "text", key: "formSending", label: "Sending text", max: 24 },
      { kind: "text", key: "formSendAnother", label: "Send-another button", max: 36 },
      { kind: "heading", key: "_footer", label: "Footer & floating button" },
      { kind: "text", key: "footerCta", label: "Round footer button", max: 24 },
      { kind: "text", key: "footerLinksHeading", label: "Links heading", max: 24 },
      { kind: "text", key: "footerContactHeading", label: "Contact heading", max: 24 },
      { kind: "text", key: "footerWhatsapp", label: "WhatsApp link", max: 24 },
      { kind: "text", key: "footerRights", label: "Copyright text", max: 60 },
      { kind: "text", key: "footerPrivacy", label: "Privacy link", max: 30 },
      { kind: "text", key: "footerBackToTop", label: "Back-to-top link", max: 24 },
      { kind: "text", key: "whatsappTooltip", label: "WhatsApp button tooltip", max: 32 },
    ],
  },
];

export const SETTINGS_SECTION: SectionDef = {
  key: "settings",
  label: "Business details",
  description: "Contact details, links, location and search-engine text.",
  fields: [
    { kind: "text", key: "businessName", label: "Business name", max: 60, required: true },
    { kind: "text", key: "tagline", label: "Tagline", max: 60 },
    { kind: "text", key: "location", label: "City / region", max: 60, placeholder: "Surat, Gujarat — India" },
    { kind: "text", key: "email", label: "Email", max: 120, format: "email" },
    { kind: "text", key: "phone", label: "Phone", max: 30, format: "phone", placeholder: "+91 99985 06429" },
    { kind: "text", key: "whatsapp", label: "WhatsApp number", max: 30, format: "phone", help: "Include the country code." },
    { kind: "text", key: "whatsappMessage", label: "WhatsApp greeting", max: 160, help: "Pre-filled message when someone taps a WhatsApp button." },
    { kind: "toggle", key: "whatsappFloat", label: "Show the floating WhatsApp button", help: "A round button that stays in the corner of the screen." },
    {
      kind: "text",
      key: "bookingUrl",
      label: "Discovery-call booking link",
      max: 300,
      format: "url",
      help: "e.g. a Calendly link. If empty, “Book a Free Discovery Call” opens the inquiry form instead.",
    },
    { kind: "text", key: "privacyUrl", label: "Privacy policy link", max: 300, format: "url", help: "Linked from the footer and the form's consent checkbox." },
    { kind: "textarea", key: "address", label: "Studio address", max: 240, rows: 3 },
    { kind: "textarea", key: "hours", label: "Opening hours", max: 160, rows: 2, help: "Optional. Hidden when empty." },
    {
      kind: "text",
      key: "mapQuery",
      label: "Map search text",
      max: 200,
      help: "Ideally your exact Google Maps business name + address. Leave empty to use the address above.",
    },
    { kind: "text", key: "instagram", label: "Instagram URL", max: 200, format: "url" },
    { kind: "text", key: "linkedin", label: "LinkedIn URL", max: 200, format: "url" },
    { kind: "text", key: "facebook", label: "Facebook URL", max: 200, format: "url" },
    { kind: "text", key: "youtube", label: "YouTube URL", max: 200, format: "url" },
    { kind: "heading", key: "_brand", label: "Logos & share image" },
    {
      kind: "media",
      key: "logo",
      label: "Logo (for light backgrounds)",
      accept: "image",
      help: "Used in the header. A transparent PNG or WebP, wider than tall, works best. Leave empty for the built-in Adazot logo.",
    },
    {
      kind: "media",
      key: "logoLight",
      label: "Logo (for dark backgrounds)",
      accept: "image",
      help: "Used in the mobile menu and footer — usually a white version. Leave empty for the built-in white logo.",
    },
    {
      kind: "media",
      key: "shareImage",
      label: "Share image",
      accept: "image",
      help: "Shown when the site link is shared on WhatsApp, LinkedIn, etc. Use 1200 × 630 px. Leave empty for the built-in one.",
    },
    { kind: "heading", key: "_seo", label: "Search engines" },
    { kind: "text", key: "seoTitle", label: "Search result title", max: 70, help: "Shown in Google results and browser tabs (≈60 characters)." },
    { kind: "textarea", key: "seoDescription", label: "Search result description", max: 200, rows: 3, help: "≈155 characters works best." },
  ],
};

export const ALL_SECTIONS: SectionDef[] = [SETTINGS_SECTION, ...CONTENT_SECTIONS];

export function getSectionDef(key: string): SectionDef | undefined {
  return ALL_SECTIONS.find((s) => s.key === key);
}
