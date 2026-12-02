"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { deleteMediaAction, updateMediaAltAction } from "@/app/admin/actions";
import type { UploadLimits } from "@/lib/media/limits";
import type { MediaItem } from "@/lib/media/types";
import { cn, formatBytes } from "@/lib/utils";
import { ACCEPT_ATTR, precheckFile, uploadFile } from "./media-client";
import { MediaThumb } from "./MediaPicker";
import { Badge, formatDateTime, inputClass, smallButton } from "./ui";

interface QueueEntry {
  id: string;
  name: string;
  progress: number;
  error?: string;
  done?: boolean;
}

export function MediaManager({ items, usage, limits }: { items: MediaItem[]; usage: Record<string, string[]>; limits: UploadLimits }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [dragging, setDragging] = useState(false);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");

  const patch = (id: string, change: Partial<QueueEntry>) => setQueue((q) => q.map((e) => (e.id === id ? { ...e, ...change } : e)));

  const uploadAll = async (files: FileList | File[] | null) => {
    if (!files?.length) return;
    const list = Array.from(files);
    const entries = list.map((file, i) => ({ id: `${Date.now()}-${i}`, name: file.name, progress: 0 }));
    setQueue((q) => [...entries, ...q.filter((e) => !e.done)]);
    // One at a time keeps memory and bandwidth predictable on slow connections.
    for (const [i, file] of list.entries()) {
      const entry = entries[i];
      const problem = precheckFile(file, limits);
      if (problem) {
        patch(entry.id, { error: problem });
        continue;
      }
      try {
        await uploadFile(file, file.name, (p) => patch(entry.id, { progress: p }));
        patch(entry.id, { progress: 1, done: true });
        router.refresh();
      } catch (e) {
        patch(entry.id, { error: (e as Error).message });
      }
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  const visible = items.filter((m) => filter === "all" || m.kind === filter);

  return (
    <div>
      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          uploadAll(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-colors",
          dragging ? "border-olive bg-olive/5" : "border-ink/20 bg-white hover:border-ink/40",
        )}
      >
        <span className="font-display text-lg font-bold">Drop photos or videos here</span>
        <span className="mt-1 text-sm text-muted">
          or <span className="font-semibold text-ink underline underline-offset-4">browse your files</span> · JPG, PNG, WebP, AVIF, GIF up to {formatBytes(limits.image)} · MP4/WebM up to{" "}
          {formatBytes(limits.video)}
        </span>
        <input ref={inputRef} type="file" multiple accept={ACCEPT_ATTR.any} className="sr-only" onChange={(e) => uploadAll(e.target.files)} />
      </label>

      {queue.length ? (
        <ul className="mt-4 space-y-2" aria-live="polite">
          {queue.map((entry) => (
            <li key={entry.id} className="rounded-xl border border-line bg-white px-4 py-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium">{entry.name}</span>
                <span className={cn("shrink-0 text-xs", entry.error ? "text-plum" : "text-muted")}>
                  {entry.error ? "Failed" : entry.done ? "Uploaded" : `${Math.round(entry.progress * 100)}%`}
                </span>
              </div>
              {entry.error ? (
                <p className="mt-1 text-xs text-plum">{entry.error}</p>
              ) : (
                <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/10">
                  <div className="h-full bg-olive transition-[width]" style={{ width: `${Math.round(entry.progress * 100)}%` }} />
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-10 mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-lg font-bold">
          Library <span className="font-normal text-muted">({items.length})</span>
        </h2>
        <div className="flex gap-1 rounded-full border border-line bg-white p-1" role="group" aria-label="Filter">
          {(["all", "image", "video"] as const).map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={cn("rounded-full px-3 py-1 text-xs font-semibold capitalize", filter === f ? "bg-ink text-cream" : "text-muted hover:text-ink")}
            >
              {f === "all" ? "All" : `${f}s`}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="rounded-2xl border border-line bg-white p-10 text-center text-sm text-muted">Nothing here yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((item) => (
            <MediaCard key={item.id} item={item} usedIn={usage[item.url] ?? []} />
          ))}
        </ul>
      )}
    </div>
  );
}

function MediaCard({ item, usedIn }: { item: MediaItem; usedIn: string[] }) {
  const [alt, setAlt] = useState(item.alt);
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  const saveAlt = () =>
    startTransition(async () => {
      const result = await updateMediaAltAction(item.id, alt);
      setMessage(result.ok ? "Saved" : result.message);
    });

  const remove = () => {
    if (!window.confirm(`Delete “${item.originalName}” permanently?`)) return;
    startTransition(async () => {
      const result = await deleteMediaAction(item.id, item.url);
      if (!result.ok) setMessage(result.message);
    });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(new URL(item.url, window.location.origin).toString());
      setMessage("Link copied");
    } catch {
      setMessage(item.url);
    }
  };

  return (
    <li className={cn("overflow-hidden rounded-2xl border border-line bg-white", pending && "opacity-60")}>
      <MediaThumb item={item} className="aspect-[16/10]" />
      <div className="space-y-3 p-4">
        <div>
          <p className="truncate text-sm font-semibold" title={item.originalName}>
            {item.originalName}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {item.kind === "video" ? "Video" : "Image"} · {formatBytes(item.size)}
            {item.width && item.height ? ` · ${item.width}×${item.height}` : ""} · {formatDateTime(item.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {usedIn.length ? (
            <span title={usedIn.join("\n")}>
              <Badge tone="success">In use ({usedIn.length})</Badge>
            </span>
          ) : (
            <Badge>Not used</Badge>
          )}
        </div>
        <div>
          <label htmlFor={`alt-${item.id}`} className="mb-1 block text-xs font-semibold">
            Default description (alt text)
          </label>
          <div className="flex gap-2">
            <input id={`alt-${item.id}`} value={alt} maxLength={200} onChange={(e) => setAlt(e.target.value)} className={cn(inputClass(), "py-1.5 text-sm")} />
            <button type="button" className={smallButton()} onClick={saveAlt} disabled={pending || alt === item.alt}>
              Save
            </button>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={smallButton()} onClick={copy}>
            Copy link
          </button>
          <a href={item.url} target="_blank" rel="noopener" className={smallButton()}>
            Open ↗
          </a>
          <button type="button" className={smallButton("danger")} onClick={remove} disabled={pending}>
            Delete
          </button>
        </div>
        {message ? (
          <p role="status" className="text-xs text-muted">
            {message}
          </p>
        ) : null}
      </div>
    </li>
  );
}
