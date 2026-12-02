import type { MediaRef, SiteContent } from "./types";

/**
 * Starting copy for the site, taken from the client's “Landing Page —
 * Content & Website Brief” (v1.0, 21 Nov 2026). Everything is editable in
 * /admin. Nothing here is invented: where the brief has no detail (opening
 * hours, client names for the food creatives, privacy policy, booking link)
 * the field is left empty and the site simply hides it.
 */

const none = (alt = ""): MediaRef => ({ src: "", type: "", alt, poster: "" });
const image = (src: string, alt: string): MediaRef => ({ src, type: "image", alt, poster: "" });
const video = (src: string, poster: string, alt: string): MediaRef => ({ src, type: "video", alt, poster });
const slide = (src: string, alt: string) => ({ media: image(src, alt) });

const FOUNTAIN_LOOP = video("/videos/fountain-loop.mp4", "/videos/fountain-poster.jpg", "Event reel: welcome décor, live music and a full crowd at Mehfil-E Semicolon");
const FOUNTAIN_FULL = video("/videos/fountain-full.mp4", "/videos/fountain-poster.jpg", "Mehfil-E Semicolon event reel");
const EUPHORIA_LOOP = video("/videos/euphoria-loop.mp4", "/videos/euphoria-poster.jpg", "Venue reel: floral stage, lounge seating and banquet set-up");
const EUPHORIA_FULL = video("/videos/euphoria-full.mp4", "/videos/euphoria-poster.jpg", "Euphoria venue reel");

export const DEFAULT_CONTENT: SiteContent = {
  settings: {
    businessName: "Adazot",
    tagline: "Beyond the Ordinary",
    location: "Surat, Gujarat — India",
    seoTitle: "Adazot | Creative & Digital Marketing Agency in Surat",
    seoDescription:
      "Adazot is a creative and digital marketing agency offering social media management, content creation, brand storytelling, and performance marketing.",
    email: "adazotmedia@gmail.com",
    phone: "+91 99985 06429",
    whatsapp: "+91 99985 06429",
    whatsappMessage: "Hi Adazot! I'd like to talk about my brand.",
    whatsappFloat: true,
    bookingUrl: "",
    privacyUrl: "",
    address: "722, 7th Floor, Avadh Kontina, VIP Rd,\nOpp. Luthra Circle, Surat,\nGujarat 395007, India",
    hours: "",
    mapQuery: "Avadh Kontina, VIP Road, Surat, Gujarat 395007",
    instagram: "https://www.instagram.com/adazotofficial/",
    linkedin: "",
    facebook: "",
    youtube: "",
    // Empty = the built-in Adazot files in /public/brand.
    logo: none("Adazot — Beyond the Ordinary"),
    logoLight: none("Adazot — Beyond the Ordinary"),
    shareImage: none("Adazot — Beyond the Ordinary"),
  },

  hero: {
    eyebrow: "Creative thinking. Measurable intent.",
    heading: "Beyond the [clip] *Ordinary.*\nBuilt for Brands Going Further.",
    body: "Adazot is a digital marketing and creative agency helping ambitious businesses stand out through thoughtful content, distinctive storytelling, and performance-focused marketing.",
    primaryCta: "Let’s Build Your Brand",
    secondaryCta: "View Our Work",
    meta: "Digital marketing & creative agency",
    clip: video("/videos/hero-clip.mp4", "", "Live music at an event filmed by Adazot"),
    reels: [
      { title: "Mehfil-E Semicolon", label: "Event reel", media: FOUNTAIN_LOOP, sound: FOUNTAIN_FULL },
      { title: "Euphoria — The Fine Dine", label: "Venue reel", media: EUPHORIA_LOOP, sound: EUPHORIA_FULL },
    ],
  },

  marquee: {
    items: [{ text: "Social Media" }, { text: "Content" }, { text: "Growth" }, { text: "Performance" }, { text: "Storytelling" }],
  },

  about: {
    eyebrow: "About Adazot",
    heading: "Your Brand Deserves More Than *Ordinary.*",
    body: "At Adazot, we bring creativity and strategy together to help businesses communicate with clarity and confidence. From social media management and content creation to performance campaigns and brand storytelling, we create connected marketing experiences designed around each brand’s goals.",
    primaryCta: "Let’s Collaborate",
  },

  services: {
    eyebrow: "Our Services",
    heading: "Everything Your Brand Needs to *Move Forward.*",
    body: "Five connected disciplines, planned around one goal: helping your brand show up with clarity — and keep moving.",
    items: [
      {
        title: "Social Media Management",
        description: "Content planning, publishing coordination, page management, and consistent brand communication.",
        tags: "Planning, Publishing, Page management",
      },
      {
        title: "Content Creation",
        description: "Reels, social graphics, campaign creatives, and platform-ready content.",
        tags: "Reels, Social graphics, Campaign creatives",
      },
      {
        title: "Engagement & Growth",
        description: "Audience engagement approaches, community interaction, and growth-focused content direction.",
        tags: "Community, Engagement, Growth direction",
      },
      {
        title: "Performance Marketing",
        description: "Paid campaign planning, creative testing, and lead-generation optimization.",
        tags: "Paid campaigns, Creative testing, Lead generation",
      },
      {
        title: "Brand Storytelling",
        description: "Brand messaging, creative concepts, and narratives that make your business memorable.",
        tags: "Messaging, Concepts, Narrative",
      },
    ],
  },

  work: {
    eyebrow: "Our Work",
    heading: "Ideas Made *Visible.*",
    body: "Explore a selection of creative work, campaigns, and content crafted for businesses with different stories to tell.",
    ctaLabel: "Discuss Your Project",
    items: [
      {
        title: "Every bite hits different.",
        client: "Euphoria",
        industry: "Food & Beverage",
        service: "Carousel post",
        summary: "Moody, close-up food stills with playful handwritten captions — three frames built to keep people swiping.",
        media: image("/images/work/euphoria-bites-1.jpg", "Chopsticks lifting herb-tossed noodles, captioned “Not to brag, but…”"),
        sound: none(),
        slides: [
          slide("/images/work/euphoria-bites-2.jpg", "Sushi rolls with green tobiko and a carved flower garnish, captioned “Every bite hits different.”"),
          slide("/images/work/euphoria-bites-3.jpg", "Top-down plate of red sauce and fresh greens, captioned “Texture test? Passed & how.”"),
        ],
      },
      {
        title: "A little Pasta affair",
        client: "La Ceremonie",
        industry: "Food & Beverage",
        service: "Carousel post · Motion",
        summary: "A cover still of three pastas on marble, followed by short motion frames for each dish.",
        media: image("/images/work/ceremonie-pasta-1.jpg", "Three plates of pasta on a marble table, titled “a little Pasta affair”"),
        sound: none(),
        slides: [
          { media: video("/videos/ceremonie-pasta-2.mp4", "/videos/ceremonie-pasta-2-poster.jpg", "A fork twirling Alfredo pasta") },
          { media: video("/videos/ceremonie-pasta-3.mp4", "/videos/ceremonie-pasta-3-poster.jpg", "A fork lifting Arrabiata pasta") },
          { media: video("/videos/ceremonie-pasta-4.mp4", "/videos/ceremonie-pasta-4-poster.jpg", "A fork lifting pink sauce pasta") },
        ],
      },
      {
        title: "Mint Mojito — Pure. Cool. Rush.",
        client: "La Ceremonie",
        industry: "Food & Beverage",
        service: "Menu creative",
        summary: "A split-frame drink feature pairing a close-up with a clean cut-out on paper texture.",
        media: image("/images/work/ceremonie-mojito.jpg", "Mint mojito in a ribbed glass with a carved citrus garnish"),
        sound: none(),
        slides: [],
      },
      {
        title: "Mehfil-E Semicolon",
        client: "La Fountain Blu",
        industry: "Hospitality & Events",
        service: "Event reel",
        summary: "A vertical event reel that walks viewers from the welcome décor into the live music and the crowd — built for Instagram and Reels.",
        media: FOUNTAIN_LOOP,
        sound: FOUNTAIN_FULL,
        slides: [],
      },
      {
        title: "Slow days at La Ceremonie",
        client: "La Ceremonie",
        industry: "Hospitality",
        service: "Carousel post",
        summary: "A seamless two-frame panorama of the rooftop terrace — swipe and the photos run on from one frame to the next.",
        media: image("/images/work/ceremonie-slow-days-1.jpg", "Rooftop terrace seating under a curved pergola, titled “Slow days at La-Ceremionie”"),
        sound: none(),
        slides: [slide("/images/work/ceremonie-slow-days-2.jpg", "The terrace continues: dining tables at dusk, captioned “Slow down and stay awhile.”")],
      },
      {
        title: "Euphoria — The Fine Dine",
        client: "Euphoria",
        industry: "Fine dining & banquets",
        service: "Venue reel",
        summary: "A calm, cinematic walkthrough of the venue — floral stage, lounge seating and banquet set-up — for social and inquiries.",
        media: EUPHORIA_LOOP,
        sound: EUPHORIA_FULL,
        slides: [],
      },
      {
        title: "Minty, dreamy, gone & sipped!",
        client: "",
        industry: "Food & Beverage",
        service: "Carousel post",
        summary: "A drink story told in four frames: a black-and-white collage cover, then three close-ups of the mojito at the table.",
        media: image("/images/work/minty-1.jpg", "Collage of three mint mojito photos on a black-and-white background, captioned “Minty, dreamy, gone & sipped!”"),
        sound: none(),
        slides: [
          slide("/images/work/minty-2.jpg", "Mint mojito with diced cucumber and a mint sprig, a blurred table spread behind"),
          slide("/images/work/minty-3.jpg", "Mint mojito next to paneer tikka and rice"),
          slide("/images/work/minty-4.jpg", "Overhead view of the mint mojito beside a plate of starters"),
        ],
      },
    ],
  },

  process: {
    eyebrow: "How we work",
    heading: "A climb, *mapped* step by step.",
    steps: [
      { title: "Discover", text: "We audit your brand, audience, competitors and numbers to find the real opportunity." },
      { title: "Design", text: "A clear strategy and creative direction — channels, messaging and a plan you can see." },
      { title: "Deploy", text: "Content, campaigns and pages go live, tested and tuned week after week." },
      { title: "Scale", text: "We double down on what works and push your brand beyond the ordinary." },
    ],
  },

  packages: {
    eyebrow: "Packages",
    heading: "Find Your Brand’s *Next Step.*",
    body: "Flexible service combinations for businesses at different stages.",
    ctaLabel: "Get a Quote",
    customNote: "Need something in between? *Every package can be customised.*",
    note: "*Ad spend, production costs, third-party fees, and final scope to be agreed separately.",
    items: [
      {
        name: "Essential",
        tagline: "For brands building consistency",
        badge: "",
        features: [
          { tag: "Posts", text: "8 social posts / month" },
          { tag: "Reels", text: "2 short-form reels / month" },
          { tag: "Plan", text: "Basic content calendar" },
          { tag: "Report", text: "Monthly performance summary" },
        ],
      },
      {
        name: "Growth",
        tagline: "For brands ready to expand",
        badge: "",
        features: [
          { tag: "Posts", text: "12 social posts / month" },
          { tag: "Reels", text: "4 short-form reels / month" },
          { tag: "Plan", text: "Content calendar + monthly review" },
          { tag: "Community", text: "Community engagement guidance" },
          { tag: "Ads", text: "Basic ad creative support" },
        ],
      },
      {
        name: "Signature",
        tagline: "For brands seeking broader support",
        badge: "",
        features: [
          { tag: "Posts", text: "16 social posts / month" },
          { tag: "Reels", text: "6 short-form reels / month" },
          { tag: "Strategy", text: "Content strategy + monthly review" },
          { tag: "Community", text: "Community management support" },
          { tag: "Ads", text: "Paid campaign management*" },
        ],
      },
    ],
  },

  contact: {
    eyebrow: "Contact",
    heading: "Let’s Create Something *Extraordinary.*",
    body: "Tell us what you’re building. We’d love to hear about your brand, goals, and the creative challenges ahead.",
    discoveryCta: "Book a Free Discovery Call",
    formTitle: "Start your inquiry",
    formIntro: "Fields marked * are required.",
    consentText: "I agree to Adazot contacting me about this inquiry using the details above.",
    submitLabel: "Send My Inquiry",
    successTitle: "Thanks for reaching out!",
    successBody: "Your inquiry has been received. Our team will get back to you soon.",
    mapHeading: "Visit Adazot",
  },

  footer: {
    blurb: "Adazot — Beyond the Ordinary.",
    servicesLine: "Social Media • Content • Growth • Performance • Storytelling",
  },

  labels: {
    navHome: "Home",
    navAbout: "About",
    navServices: "Services",
    navWork: "Our Work",
    navProcess: "How we work",
    navPackages: "Packages",
    navContact: "Contact",
    headerCta: "Let’s Talk",
    menuCall: "Call",
    menuChat: "Chat",
    menuEmail: "Email",
    heroWatch: "Watch with sound",
    heroScroll: "Scroll",
    tapesPause: "Pause motion",
    tapesPlay: "Play motion",
    aboutPanelLabel: "What we do",
    aboutPanelHeading: "One connected\nteam for",
    serviceLink: "Ask about this service",
    workSwipeHint: "Swipe to see more →",
    workReelBadge: "Reel",
    workViewBadge: "View",
    workLightboxCta: "Discuss a similar project",
    contactCall: "Call",
    contactEmail: "Email",
    contactInstagram: "Instagram",
    contactStudio: "Studio",
    formName: "Full name",
    formCompany: "Business / brand name",
    formEmail: "Email",
    formPhone: "Phone / WhatsApp",
    formPhonePlaceholder: "+91",
    formMessage: "Project details",
    formMessagePlaceholder: "Your brand, your goals, timelines — anything that helps.",
    formSending: "Sending…",
    formSendAnother: "Send another inquiry",
    mapLabel: "Location",
    mapDirections: "Get directions",
    footerCta: "Let’s Talk",
    footerLinksHeading: "Quick links",
    footerContactHeading: "Contact",
    footerWhatsapp: "WhatsApp us",
    footerRights: "All rights reserved.",
    footerPrivacy: "Privacy Policy",
    footerBackToTop: "Back to top",
    whatsappTooltip: "Chat on WhatsApp",
  },
};
