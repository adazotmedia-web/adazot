import Image from "next/image";
import type { MediaRef } from "@/lib/content/types";
import { cn } from "@/lib/utils";
import { FallbackArt, type FallbackVariant } from "./FallbackArt";
import { LazyVideo } from "./LazyVideo";

/**
 * Fills its (relatively positioned) parent with the owner's image or video,
 * or with brand fallback art when nothing has been uploaded yet.
 */
export function MediaFrame({
  media,
  fallback,
  sizes,
  preload = false,
  className,
  imageClassName,
  controlsClassName,
}: {
  media: MediaRef;
  fallback: FallbackVariant;
  sizes: string;
  preload?: boolean;
  className?: string;
  imageClassName?: string;
  controlsClassName?: string;
}) {
  const hasMedia = Boolean(media.src);
  const isVideo = hasMedia && media.type === "video";
  // Same-site images go through the Next.js optimizer; external links and SVGs are shown as-is.
  const unoptimized = !media.src.startsWith("/") || /\.svg$/i.test(media.src);

  return (
    <div className={cn("absolute inset-0", className)}>
      {(!hasMedia || isVideo) && <FallbackArt variant={fallback} />}
      {isVideo && (
        <LazyVideo
          src={media.src}
          poster={media.poster}
          label={media.alt}
          eager={preload}
          className={imageClassName}
          controlsClassName={controlsClassName}
        />
      )}
      {hasMedia && !isVideo && (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          preload={preload}
          unoptimized={unoptimized}
          className={cn("object-cover", imageClassName)}
        />
      )}
    </div>
  );
}
