"use client";

import { useEffect, useState, useTransition } from "react";
import { resetSectionAction, saveSectionAction } from "@/app/admin/actions";
import type { FieldError } from "@/lib/content/sanitize";
import type { SectionDef } from "@/lib/content/schema";
import type { UploadLimits } from "@/lib/media/limits";
import type { MediaItem } from "@/lib/media/types";
import { cn } from "@/lib/utils";
import { FieldControl, withKeys, type Obj } from "./fields";
import { MediaLibraryProvider } from "./media-client";
import { Card, smallButton } from "./ui";

/** Stable JSON for dirty-checking, ignoring local-only keys like `_key`. */
const serialize = (value: unknown) => JSON.stringify(value, (k, v) => (k.startsWith("_") ? undefined : v));

export function SectionEditor({
  section,
  initialValue,
  media,
  limits,
  customised,
}: {
  section: SectionDef;
  initialValue: Record<string, unknown>;
  media: MediaItem[];
  limits: UploadLimits;
  customised: boolean;
}) {
  const [value, setValue] = useState<Obj>(() => withKeys(section.fields, initialValue));
  const [saved, setSaved] = useState(() => serialize(initialValue));
  const [isCustomised, setIsCustomised] = useState(customised);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [pending, startTransition] = useTransition();
  const dirty = serialize(value) !== saved;

  useUnsavedChangesWarning(dirty);

  const apply = (next: Record<string, unknown>) => {
    setValue(withKeys(section.fields, next));
    setSaved(serialize(next));
    setErrors([]);
  };

  const save = () =>
    startTransition(async () => {
      const result = await saveSectionAction(section.key, JSON.parse(serialize(value)));
      if (result.ok) {
        apply(result.value);
        setIsCustomised(true);
        setStatus("saved");
      } else {
        setErrors(result.errors);
        setStatus("error");
      }
    });

  const reset = () => {
    if (!window.confirm(`Restore the original “${section.label}” content? Your saved edits for this section will be replaced.`)) return;
    startTransition(async () => {
      const result = await resetSectionAction(section.key);
      if (result.ok) {
        apply(result.value);
        setIsCustomised(false);
        setStatus("saved");
      }
    });
  };

  const discard = () => {
    setValue(withKeys(section.fields, JSON.parse(saved)));
    setErrors([]);
    setStatus("idle");
  };

  const message = pending
    ? "Saving…"
    : dirty
      ? "You have unsaved changes"
      : status === "saved"
        ? "Saved — the website has been updated."
        : status === "error"
          ? "Couldn't save. Please fix the problems listed above."
          : "All changes saved";

  return (
    <MediaLibraryProvider initial={media} limits={limits}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        noValidate
      >
        <Card className="p-5 sm:p-8">
          <div className="mb-6 border-b border-line pb-5">
            <h2 className="font-display text-xl font-bold tracking-[-0.02em]">{section.label}</h2>
            <p className="mt-1 text-sm text-muted">{section.description}</p>
          </div>

          {errors.length ? (
            <div role="alert" className="mb-6 rounded-2xl border border-plum/30 bg-plum/[0.06] p-4 text-sm text-plum">
              <p className="font-semibold">Please fix {errors.length === 1 ? "this" : `these ${errors.length} things`} before saving:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {errors.slice(0, 8).map((e) => (
                  <li key={e.path + e.message}>{e.message}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="space-y-6">
            {section.fields.map((field) => (
              <FieldControl
                key={field.key}
                field={field}
                value={value[field.key]}
                onChange={(v) => {
                  setValue((prev) => ({ ...prev, [field.key]: v }));
                  if (status !== "idle") setStatus("idle");
                }}
                path={field.key}
                errors={errors}
              />
            ))}
          </div>
        </Card>

        <div className="sticky bottom-4 z-20 mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-[0_20px_40px_-20px_rgba(27,26,21,0.35)] backdrop-blur sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p aria-live="polite" className={cn("flex items-center gap-2 text-sm", dirty ? "text-ink" : status === "error" ? "text-plum" : "text-muted")}>
            <span aria-hidden="true" className={cn("size-2 rounded-full", dirty ? "bg-gold" : status === "error" ? "bg-plum" : "bg-olive/60")} />
            {message}
          </p>
          <div className="flex flex-wrap gap-2">
            {isCustomised && !dirty ? (
              <button type="button" className={smallButton()} onClick={reset} disabled={pending}>
                Restore original
              </button>
            ) : null}
            {dirty ? (
              <button type="button" className={smallButton()} onClick={discard} disabled={pending}>
                Discard changes
              </button>
            ) : null}
            <button type="submit" className={cn(smallButton("solid"), "px-5")} disabled={pending || !dirty}>
              {pending ? "Saving…" : "Save & publish"}
            </button>
          </div>
        </div>
      </form>
    </MediaLibraryProvider>
  );
}

/** Warns before leaving the page (reload, close, or an in-app link) with unsaved edits. */
function useUnsavedChangesWarning(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || link.target === "_blank" || link.href.startsWith("mailto:")) return;
      if (!window.confirm("You have unsaved changes. Leave without saving?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", beforeUnload);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      window.removeEventListener("click", onClick, true);
    };
  }, [dirty]);
}
