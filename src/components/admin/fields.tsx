"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { FieldError } from "@/lib/content/sanitize";
import { mediaKindFromSrc } from "@/lib/content/sanitize";
import type { FieldDef, ListField, MediaField, TextareaField, TextField, ToggleField } from "@/lib/content/schema";
import type { MediaRef } from "@/lib/content/types";
import type { MediaItem } from "@/lib/media/types";
import { cn, plainText } from "@/lib/utils";
import { ACCEPT_ATTR, extractPoster, precheckFile, uploadFile, useMediaLibrary } from "./media-client";
import { MediaPicker } from "./MediaPicker";
import { inputClass, smallButton } from "./ui";

/*
 * Renders one schema field (recursively for lists). Values are plain JSON;
 * list items carry a local `_key` (stripped before saving) for stable React keys.
 */

export type Obj = Record<string, unknown> & { _key?: string };

let keyCounter = 0;
export const nextKey = () => `k${++keyCounter}`;

/**
 * Adds `_key` to every list item so items keep their identity while being
 * reordered. Loaded items are keyed by position, so the server and the browser
 * render the same ids; items added later get counter keys (`k…`), which can't clash.
 */
export function withKeys(fields: FieldDef[], value: unknown): Obj {
  const obj: Obj = { ...((value as Obj) ?? {}) };
  for (const field of fields) {
    if (field.kind === "list") {
      const items = Array.isArray(obj[field.key]) ? (obj[field.key] as unknown[]) : [];
      obj[field.key] = items.map((item, i) => ({ ...withKeys(field.fields, item), _key: `s${i}` }));
    }
  }
  return obj;
}

function emptyItem(fields: FieldDef[]): Obj {
  const item: Obj = { _key: nextKey() };
  for (const f of fields) {
    if (f.kind === "heading") continue;
    item[f.key] = f.kind === "list" ? [] : f.kind === "media" ? { src: "", type: "", alt: "", poster: "" } : f.kind === "toggle" ? false : "";
  }
  return item;
}

interface ControlProps<F extends FieldDef> {
  field: F;
  value: unknown;
  onChange: (value: unknown) => void;
  path: string;
  errors: FieldError[];
}

export function FieldControl(props: ControlProps<FieldDef>) {
  const { field } = props;
  if (field.kind === "list") return <ListControl {...(props as ControlProps<ListField>)} />;
  if (field.kind === "media") return <MediaControl {...(props as ControlProps<MediaField>)} />;
  if (field.kind === "toggle") return <ToggleControl {...(props as ControlProps<ToggleField>)} />;
  if (field.kind === "heading") {
    return (
      <h3 className="border-t border-line pt-6 text-[0.7rem] font-extrabold tracking-[0.2em] text-sage-deep uppercase first:border-t-0 first:pt-0">
        {field.label}
      </h3>
    );
  }
  return <TextControl {...(props as ControlProps<TextField | TextareaField>)} />;
}

const fieldId = (path: string) => `f-${path.replace(/\./g, "-")}`;

function FieldLabel({ id, field, required }: { id: string; field: FieldDef; required?: boolean }) {
  return (
    <label htmlFor={id} className="mb-1 block text-sm font-semibold text-ink">
      {field.label}
      {required ? (
        <span className="text-plum" aria-hidden="true">
          {" "}
          *
        </span>
      ) : null}
    </label>
  );
}

function Help({ id, text }: { id: string; text?: string }) {
  return text ? (
    <p id={id} className="mb-2 text-[0.8rem] leading-snug text-muted">
      {text}
    </p>
  ) : null;
}

function ErrorText({ id, error }: { id: string; error?: FieldError }) {
  return error ? (
    <p id={id} className="mt-1.5 text-[0.82rem] font-medium text-plum">
      {error.message}
    </p>
  ) : null;
}

/* ───────────── Text & textarea ───────────── */

function TextControl({ field, value, onChange, path, errors }: ControlProps<TextField | TextareaField>) {
  const id = fieldId(path);
  const text = typeof value === "string" ? value : "";
  const error = errors.find((e) => e.path === path);
  const describedBy = [field.help ? `${id}-help` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;
  const common = {
    id,
    value: text,
    maxLength: field.max,
    placeholder: field.placeholder,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: inputClass(Boolean(error)),
  } as const;
  const format = field.kind === "text" ? field.format : undefined;

  return (
    <div>
      <FieldLabel id={id} field={field} required={field.required} />
      <Help id={`${id}-help`} text={field.help} />
      {field.kind === "textarea" ? (
        <textarea {...common} rows={field.rows ?? 3} onChange={(e) => onChange(e.target.value)} className={cn(common.className, "resize-y leading-relaxed")} />
      ) : (
        <input
          {...common}
          type={format === "email" ? "email" : format === "url" ? "url" : format === "phone" ? "tel" : "text"}
          inputMode={format === "number" ? "decimal" : undefined}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
      <div className="mt-1 flex justify-between gap-3">
        <ErrorText id={`${id}-error`} error={error} />
        <span className={cn("ml-auto font-mono text-[0.66rem] text-muted", text.length >= field.max && "text-plum")}>
          {text.length}/{field.max}
        </span>
      </div>
    </div>
  );
}

/* ───────────── Toggle ───────────── */

function ToggleControl({ field, value, onChange, path }: ControlProps<ToggleField>) {
  const id = fieldId(path);
  const on = value === true;
  return (
    <div className="flex items-start justify-between gap-6 rounded-2xl border border-line bg-[#faf8f4] p-4">
      <div>
        <label htmlFor={id} className="block text-sm font-semibold text-ink">
          {field.label}
        </label>
        {field.help ? (
          <p id={`${id}-help`} className="mt-1 text-[0.8rem] leading-snug text-muted">
            {field.help}
          </p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={field.help ? `${id}-help` : undefined}
        onClick={() => onChange(!on)}
        className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", on ? "bg-sage-deep" : "bg-ink/20")}
      >
        <span className={cn("absolute top-1 left-1 size-5 rounded-full bg-white shadow transition-transform", on && "translate-x-5")} />
      </button>
    </div>
  );
}

/* ───────────── Media ───────────── */

function MediaControl({ field, value, onChange, path, errors }: ControlProps<MediaField>) {
  const id = fieldId(path);
  const media: MediaRef = { src: "", type: "", alt: "", poster: "", ...((value as Partial<MediaRef>) ?? {}) };
  const { add, limits } = useMediaLibrary();
  const [picker, setPicker] = useState<null | "main" | "poster">(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const error = errors.find((e) => e.path === path);
  const kind = mediaKindFromSrc(media.src, field.accept);

  const set = (patch: Partial<MediaRef>) => {
    const next = { ...media, ...patch };
    next.type = mediaKindFromSrc(next.src, field.accept);
    if (next.type !== "video") next.poster = "";
    onChange(next);
  };

  const choose = (item: MediaItem) => {
    setPicker(null);
    set({ src: item.url, alt: media.alt || item.alt });
  };

  const onUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError("");
    const problem = precheckFile(file, limits);
    if (problem) return setUploadError(problem);
    try {
      setBusy("Uploading 0%");
      const item = await uploadFile(file, file.name, (f) => setBusy(`Uploading ${Math.round(f * 100)}%`));
      add(item);
      let poster = "";
      if (item.kind === "video") {
        setBusy("Creating a preview image…");
        const still = await extractPoster(file);
        if (still) {
          const posterItem = await uploadFile(still, `${file.name.replace(/\.[^.]+$/, "")}-poster.jpg`).catch(() => null);
          if (posterItem) {
            add(posterItem);
            poster = posterItem.url;
          }
        }
      }
      onChange({ src: item.url, type: item.kind, alt: media.alt || item.alt, poster });
    } catch (e) {
      setUploadError((e as Error).message);
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const acceptLabel = field.accept === "any" ? "image or video" : field.accept;

  return (
    <fieldset className="rounded-2xl border border-line bg-[#faf8f4] p-4" aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="px-1 text-sm font-semibold">{field.label}</legend>
      <Help id={`${id}-help`} text={field.help} />
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl border border-line bg-ink sm:w-32">
          {media.src ? (
            kind === "video" ? (
              <video key={media.src} src={`${media.src}#t=0.1`} poster={media.poster || undefined} muted playsInline preload="metadata" className="absolute inset-0 size-full object-cover" />
            ) : (
              <Image src={media.src} alt="" fill sizes="128px" className="object-cover" unoptimized={!media.src.startsWith("/") || media.src.endsWith(".svg")} />
            )
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_50%_30%,#3b3525,#1b1a15)] p-3 text-center font-mono text-[0.62rem] tracking-[0.12em] text-cream/70 uppercase">
              Built-in
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <p className="text-[0.82rem] text-muted">
            {media.src ? (
              <>
                {kind === "video" ? "Video" : "Image"}: <span className="break-all text-ink">{media.src}</span>
              </>
            ) : (
              <>No file chosen. The site uses its built-in default here.</>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={smallButton("solid")} onClick={() => setPicker("main")} disabled={Boolean(busy)}>
              Choose from library
            </button>
            <button type="button" className={smallButton()} onClick={() => fileRef.current?.click()} disabled={Boolean(busy)}>
              {busy ?? `Upload ${acceptLabel}`}
            </button>
            {media.src ? (
              <button type="button" className={smallButton("danger")} onClick={() => set({ src: "" })} disabled={Boolean(busy)}>
                Remove
              </button>
            ) : null}
            <input ref={fileRef} type="file" accept={ACCEPT_ATTR[field.accept]} className="sr-only" tabIndex={-1} onChange={(e) => onUpload(e.target.files?.[0])} />
          </div>

          {media.src ? (
            <div>
              <label htmlFor={`${id}-alt`} className="mb-1 block text-[0.8rem] font-semibold">
                Description for screen readers <span className="font-normal text-muted">(alt text)</span>
              </label>
              <input id={`${id}-alt`} value={media.alt} maxLength={200} onChange={(e) => set({ alt: e.target.value })} placeholder="e.g. Our team filming a product reel" className={inputClass()} />
            </div>
          ) : null}

          {kind === "video" ? (
            <div className="flex flex-wrap items-center gap-2 text-[0.8rem]">
              <span className="font-semibold">Preview image:</span>
              <span className="text-muted">{media.poster ? media.poster.split("/").pop() : "none (first frame is used)"}</span>
              <button type="button" className={smallButton()} onClick={() => setPicker("poster")}>
                {media.poster ? "Change" : "Choose"}
              </button>
              {media.poster ? (
                <button type="button" className={smallButton()} onClick={() => onChange({ ...media, poster: "" })}>
                  Clear
                </button>
              ) : null}
            </div>
          ) : null}

          <details className="text-[0.8rem]">
            <summary className="cursor-pointer text-muted hover:text-ink">Use a link or a file in /public instead</summary>
            <input
              aria-label={`${field.label} link`}
              value={media.src}
              onChange={(e) => set({ src: e.target.value.trim() })}
              placeholder="/videos/showreel.mp4 or https://…"
              className={cn(inputClass(), "mt-2")}
            />
          </details>

          {uploadError ? (
            <p role="alert" className="text-[0.82rem] font-medium text-plum">
              {uploadError}
            </p>
          ) : null}
          <ErrorText id={`${id}-error`} error={error} />
        </div>
      </div>

      <MediaPicker
        open={picker !== null}
        accept={picker === "poster" ? "image" : field.accept}
        title={picker === "poster" ? "Choose a preview image" : `Choose ${acceptLabel === "image or video" ? "an image or video" : `a ${acceptLabel}`}`}
        onClose={() => setPicker(null)}
        onSelect={(item) => {
          if (picker !== "poster") return choose(item);
          setPicker(null);
          onChange({ ...media, poster: item.url });
        }}
      />
    </fieldset>
  );
}

/* ───────────── Lists ───────────── */

function ListControl({ field, value, onChange, path, errors }: ControlProps<ListField>) {
  const items = (Array.isArray(value) ? value : []) as Obj[];
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const listError = errors.find((e) => e.path === path);

  const toggle = (key: string) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const add = () => {
    const item = emptyItem(field.fields);
    onChange([...items, item]);
    setOpen((prev) => new Set(prev).add(item._key!));
  };

  const move = (index: number, delta: number) => {
    const next = [...items];
    const [item] = next.splice(index, 1);
    next.splice(index + delta, 0, item);
    onChange(next);
  };

  const remove = (index: number, title: string) => {
    if (!window.confirm(`Remove “${title}”?`)) return;
    onChange(items.filter((_, i) => i !== index));
  };

  return (
    <fieldset>
      <legend className="mb-1 text-sm font-semibold">{field.label}</legend>
      <Help id={`${fieldId(path)}-help`} text={field.help} />
      <ol className="space-y-2">
        {items.map((item, i) => {
          const key = item._key ?? String(i);
          const rawTitle = field.titleKey ? String(item[field.titleKey] ?? "") : "";
          const title = plainText(rawTitle) || `${field.itemLabel} ${i + 1}`;
          const hasError = errors.some((e) => e.path.startsWith(`${path}.${i}.`));
          const isOpen = open.has(key) || hasError;
          const panelId = `${fieldId(path)}-${key}`;
          return (
            <li key={key} className={cn("rounded-2xl border bg-white", hasError ? "border-plum/50" : "border-line")}>
              <div className="flex items-center gap-1 py-1.5 pr-2 pl-1">
                <button
                  type="button"
                  onClick={() => toggle(key)}
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  className="flex min-w-0 flex-1 items-center gap-3 rounded-xl px-3 py-2 text-left text-sm hover:bg-ink/[0.03]"
                >
                  <span aria-hidden="true" className={cn("text-xs text-muted transition-transform", isOpen && "rotate-90")}>
                    ▶
                  </span>
                  <span className="font-mono text-[0.7rem] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="truncate font-semibold">{title}</span>
                  {hasError ? <span className="text-[0.75rem] text-plum">needs attention</span> : null}
                </button>
                <IconButton label={`Move ${title} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                  ↑
                </IconButton>
                <IconButton label={`Move ${title} down`} disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                  ↓
                </IconButton>
                <IconButton label={`Remove ${title}`} disabled={items.length <= field.min} onClick={() => remove(i, title)} danger>
                  ✕
                </IconButton>
              </div>
              {isOpen ? (
                <div id={panelId} className="space-y-5 border-t border-line px-4 py-5">
                  {field.fields.map((sub) => (
                    <FieldControl
                      key={sub.key}
                      field={sub}
                      value={item[sub.key]}
                      onChange={(v) => onChange(items.map((it, j) => (j === i ? { ...it, [sub.key]: v } : it)))}
                      path={`${path}.${i}.${sub.key}`}
                      errors={errors}
                    />
                  ))}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={add} disabled={items.length >= field.max} className={smallButton()}>
          + Add {field.itemLabel.toLowerCase()}
        </button>
        <span className="text-[0.75rem] text-muted">
          {items.length} of {field.max} max
        </span>
      </div>
      {listError ? <p className="mt-1.5 text-[0.82rem] font-medium text-plum">{listError.message}</p> : null}
    </fieldset>
  );
}

function IconButton({ label, onClick, disabled, danger, children }: { label: string; onClick: () => void; disabled?: boolean; danger?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-8 items-center justify-center rounded-lg text-sm text-muted transition-colors hover:bg-ink/5 hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent",
        danger && "hover:bg-plum/10 hover:text-plum",
      )}
    >
      {children}
    </button>
  );
}
