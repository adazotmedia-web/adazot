"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { MediaItem } from "@/lib/media/types";
import { cn, formatBytes } from "@/lib/utils";
import { ACCEPT_ATTR, precheckFile, uploadFile, useMediaLibrary } from "./media-client";
import { smallButton } from "./ui";

/** Modal for choosing a file from the library (or uploading a new one). */
export function MediaPicker({
  open,
  accept,
  title,
  onSelect,
  onClose,
}: {
  open: boolean;
  accept: "image" | "video" | "any";
  title: string;
  onSelect: (item: MediaItem) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const { items, add, limits } = useMediaLibrary();
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const visible = items.filter((m) => accept === "any" || m.kind === accept);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setError("");
    const problem = precheckFile(file, limits);
    if (problem) return setError(problem);
    try {
      setProgress(0);
      const item = await uploadFile(file, file.name, setProgress);
      add(item);
      onSelect(item);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setProgress(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="picker-title"
      className="m-auto w-[min(920px,calc(100vw-2rem))] rounded-3xl bg-[#f4f1ea] p-0 text-ink shadow-2xl backdrop:bg-ink/50 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center justify-between gap-4 border-b border-line bg-white px-6 py-4">
        <h2 id="picker-title" className="font-display text-lg font-bold">
          {title}
        </h2>
        <div className="flex gap-2">
          <button type="button" className={smallButton("solid")} onClick={() => fileRef.current?.click()} disabled={progress !== null}>
            {progress !== null ? `Uploading ${Math.round(progress * 100)}%` : "Upload new"}
          </button>
          <button type="button" className={smallButton()} onClick={onClose}>
            Close
          </button>
        </div>
        <input ref={fileRef} type="file" accept={ACCEPT_ATTR[accept]} className="sr-only" tabIndex={-1} onChange={(e) => onFile(e.target.files?.[0])} />
      </div>

      <div className="max-h-[65vh] overflow-y-auto p-6">
        {error ? (
          <p role="alert" className="mb-4 rounded-xl bg-plum/10 px-4 py-3 text-sm text-plum">
            {error}
          </p>
        ) : null}
        {visible.length === 0 ? (
          <p className="py-16 text-center text-sm text-muted">No {accept === "any" ? "files" : `${accept}s`} uploaded yet — use “Upload new”.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {visible.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="group w-full overflow-hidden rounded-2xl border border-line bg-white text-left transition hover:border-ink focus-visible:border-ink"
                >
                  <MediaThumb item={item} className="aspect-[4/3]" />
                  <span className="block truncate px-3 pt-2 text-xs font-semibold">{item.originalName}</span>
                  <span className="block px-3 pb-2.5 text-[0.7rem] text-muted">
                    {item.kind === "video" ? "Video" : "Image"} · {formatBytes(item.size)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}

export function MediaThumb({ item, className }: { item: Pick<MediaItem, "url" | "kind" | "alt">; className?: string }) {
  return (
    <span className={cn("relative block overflow-hidden bg-ink/5", className)}>
      {item.kind === "video" ? (
        // "#t=0.1" makes Safari render the first frame as a thumbnail.
        <video src={`${item.url}#t=0.1`} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
      ) : (
        <Image src={item.url} alt={item.alt} fill sizes="220px" className="object-cover" unoptimized={!item.url.startsWith("/")} />
      )}
      {item.kind === "video" ? (
        <span className="absolute bottom-2 left-2 rounded-full bg-ink/70 px-2 py-0.5 font-mono text-[0.6rem] tracking-wider text-cream uppercase">Video</span>
      ) : null}
    </span>
  );
}
