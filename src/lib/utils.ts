export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

/** Removes the *accent* and [clip] markers used in headings, for plain-text contexts. */
export function plainText(text: string): string {
  return text
    .replace(/\[clip\]/gi, "")
    .replace(/\*([^*]+)\*/g, "$1")
    .replace(/\s*\n\s*/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** "https://www.instagram.com/adazotofficial/" → "@adazotofficial" */
export function instagramHandle(url: string): string {
  const match = /instagram\.com\/([A-Za-z0-9._]+)/.exec(url);
  return match ? `@${match[1]}` : url.replace(/^https?:\/\//, "");
}

/** Where “Book a Free Discovery Call” goes: the booking link, or the inquiry form. */
export function discoveryLink(bookingUrl: string): { href: string; external: boolean } {
  return bookingUrl ? { href: bookingUrl, external: true } : { href: "#contact", external: false };
}

export function digitsOnly(phone: string): string {
  return phone.replace(/[^\d]/g, "");
}

export function whatsappUrl(number: string, message?: string): string | null {
  const digits = digitsOnly(number);
  if (digits.length < 7) return null;
  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${digits}${text}`;
}

export function telUrl(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.length >= 7 ? `tel:${cleaned}` : null;
}

export function splitTags(tags: string): string[] {
  return tags
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

export function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
