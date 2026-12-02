import Image from "next/image";
import { cn } from "@/lib/utils";

/** The Adazot "A" mark, traced from the logo. Inherits `currentColor`. */
export const MARK_PATH =
  "M224.5 0L277 0L277 330L125.5 245.5L57 353L0 353L109.5 181.5L229.5 249L229.5 81.5L185 149.5L143.5 127Z";

export function Mark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 277 353"
      className={className}
      fill="currentColor"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path d={MARK_PATH} />
    </svg>
  );
}

const LOGOS = {
  color: "/brand/logo-color.png",
  black: "/brand/logo-black.png",
  white: "/brand/logo-white.png",
} as const;

/**
 * Full lock-up (mark + wordmark + tagline). Uses the logo uploaded in
 * Admin → Business details when `src` is given, otherwise the built-in files
 * (generated from /brand-source). Height comes from `className`; width follows
 * the image's own proportions.
 */
export function Logo({
  variant = "color",
  src,
  className,
  alt,
  preload,
}: {
  variant?: keyof typeof LOGOS;
  src?: string;
  className?: string;
  alt: string;
  preload?: boolean;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={0}
        height={0}
        sizes="240px"
        preload={preload}
        unoptimized={!src.startsWith("/") || /\.svg$/i.test(src)}
        style={{ width: "auto" }}
        className={cn("select-none", className)}
      />
    );
  }
  return (
    <Image
      src={LOGOS[variant]}
      alt={alt}
      width={748}
      height={247}
      sizes="180px"
      preload={preload}
      className={cn("select-none", className)}
    />
  );
}
