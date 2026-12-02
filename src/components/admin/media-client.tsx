"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { UploadLimits } from "@/lib/media/limits";
import type { MediaItem } from "@/lib/media/types";
import { formatBytes } from "@/lib/utils";

/* ───────────── Upload helpers ───────────── */

const ACCEPTED = /\.(jpe?g|png|webp|avif|gif|mp4|webm|mov|m4v)$/i;

export const ACCEPT_ATTR: Record<"image" | "video" | "any", string> = {
  image: "image/jpeg,image/png,image/webp,image/avif,image/gif",
  video: "video/mp4,video/webm,video/quicktime",
  any: "image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime",
};

/** Quick checks before uploading; the server re-checks everything. */
export function precheckFile(file: File, limits: UploadLimits): string | null {
  const isVideo = file.type.startsWith("video/") || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
  if (!ACCEPTED.test(file.name) && !file.type.startsWith("image/") && !isVideo) {
    return `${file.name}: unsupported file type. Use JPG, PNG, WebP, AVIF, GIF, MP4 or WebM.`;
  }
  const limit = isVideo ? limits.video : limits.image;
  if (file.size > limit) return `${file.name} is ${formatBytes(file.size)} — the limit is ${formatBytes(limit)}.`;
  return null;
}

/** Sends the raw file to /api/admin/media with progress reporting. */
export function uploadFile(file: Blob, name: string, onProgress?: (fraction: number) => void): Promise<MediaItem> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/admin/media");
    xhr.setRequestHeader("x-file-name", encodeURIComponent(name));
    xhr.setRequestHeader("content-type", file.type || "application/octet-stream");
    xhr.responseType = "json";
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress?.(event.loaded / event.total);
    };
    xhr.onload = () => {
      const body = xhr.response as { item?: MediaItem; error?: string } | null;
      if (xhr.status >= 200 && xhr.status < 300 && body?.item) resolve(body.item);
      else reject(new Error(body?.error ?? `Upload failed (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Network error — check your connection and try again."));
    xhr.send(file);
  });
}

/** Grabs a still frame from a video in the browser to use as its poster. */
export async function extractPoster(file: File): Promise<Blob | null> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = url;
    await waitFor(video, "loadeddata", 10_000);
    video.currentTime = Math.min(0.8, (video.duration || 2) / 3);
    await waitFor(video, "seeked", 6_000);
    const scale = Math.min(1, 1600 / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.84));
  } catch {
    return null; // Codec the browser can't decode — the video still works without a poster.
  } finally {
    URL.revokeObjectURL(url);
  }
}

function waitFor(el: HTMLVideoElement, event: string, timeout: number) {
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), timeout);
    el.addEventListener(event, () => (clearTimeout(timer), resolve()), { once: true });
    el.addEventListener("error", () => (clearTimeout(timer), reject(new Error("error"))), { once: true });
  });
}

/* ───────────── Shared library state ───────────── */

interface LibraryContext {
  items: MediaItem[];
  add: (item: MediaItem) => void;
  limits: UploadLimits;
}

const Ctx = createContext<LibraryContext | null>(null);

export function MediaLibraryProvider({ initial, limits, children }: { initial: MediaItem[]; limits: UploadLimits; children: ReactNode }) {
  const [items, setItems] = useState(initial);
  const add = useCallback((item: MediaItem) => setItems((list) => [item, ...list.filter((m) => m.id !== item.id)]), []);
  const value = useMemo(() => ({ items, add, limits }), [items, add, limits]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useMediaLibrary() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useMediaLibrary must be used inside <MediaLibraryProvider>");
  return ctx;
}
