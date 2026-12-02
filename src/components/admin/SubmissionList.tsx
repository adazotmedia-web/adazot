"use client";

import { useState, useTransition } from "react";
import { deleteSubmissionAction, setSubmissionStatusAction } from "@/app/admin/actions";
import type { Submission, SubmissionStatus } from "@/lib/submissions/repo";
import { cn, telUrl, whatsappUrl } from "@/lib/utils";
import { Badge, formatDateTime, smallButton } from "./ui";

export function SubmissionList({ items, openId, businessName }: { items: Submission[]; openId?: string; businessName: string }) {
  const [open, setOpen] = useState<string | null>(openId ?? null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  const run = (task: () => Promise<{ ok: boolean; message?: string }>) =>
    startTransition(async () => {
      const result = await task();
      setError(result.ok ? "" : (result.message ?? "Something went wrong."));
    });

  const setStatus = (ids: string[], status: SubmissionStatus) => run(() => setSubmissionStatusAction(ids, status));

  const toggle = (item: Submission) => {
    const opening = open !== item.id;
    setOpen(opening ? item.id : null);
    if (opening && item.status === "new") setStatus([item.id], "read");
  };

  const unread = items.filter((s) => s.status === "new");

  if (items.length === 0) {
    return <p className="rounded-2xl border border-line bg-white p-12 text-center text-sm text-muted">No inquiries here.</p>;
  }

  return (
    <div className={cn(pending && "opacity-80")}>
      {unread.length > 1 ? (
        <div className="mb-3 flex justify-end">
          <button type="button" className={smallButton()} onClick={() => setStatus(unread.map((s) => s.id), "read")} disabled={pending}>
            Mark all {unread.length} as read
          </button>
        </div>
      ) : null}
      {error ? (
        <p role="alert" className="mb-3 rounded-xl bg-plum/10 px-4 py-3 text-sm text-plum">
          {error}
        </p>
      ) : null}

      <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {items.map((item) => {
          const isOpen = open === item.id;
          const wa = whatsappUrl(item.phone, `Hi ${item.name.split(" ")[0]}, thanks for contacting ${businessName}!`);
          const tel = telUrl(item.phone);
          const subject = encodeURIComponent(`Re: your inquiry to ${businessName}`);
          return (
            <li key={item.id} className={cn(item.status === "new" && "bg-gold/[0.07]")}>
              <button
                type="button"
                onClick={() => toggle(item)}
                aria-expanded={isOpen}
                aria-controls={`sub-${item.id}`}
                className="flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-ink/[0.02]"
              >
                <span aria-hidden="true" className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", item.status === "new" ? "bg-plum" : "bg-transparent")} />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className={cn("truncate", item.status === "new" ? "font-bold" : "font-semibold")}>{item.name}</span>
                    <span className="truncate text-sm text-muted">{item.email}</span>
                    {item.status === "new" ? <Badge tone="new">New</Badge> : null}
                    {item.status === "archived" ? <Badge>Archived</Badge> : null}
                  </span>
                  <span className="mt-0.5 block truncate text-sm text-muted">
                    {item.interest ? <span className="font-medium text-ink/80">{item.interest} · </span> : null}
                    {item.message}
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted">{formatDateTime(item.createdAt)}</span>
              </button>

              {isOpen ? (
                <div id={`sub-${item.id}`} className="border-t border-line bg-[#faf8f4] px-5 py-5 sm:pl-12">
                  <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                    <Info label="Email">
                      <a className="underline-offset-4 hover:underline" href={`mailto:${item.email}?subject=${subject}`}>
                        {item.email}
                      </a>
                    </Info>
                    <Info label="Phone / WhatsApp">{item.phone ? tel ? <a className="underline-offset-4 hover:underline" href={tel}>{item.phone}</a> : item.phone : "Not given"}</Info>
                    <Info label="Business / brand">{item.company || "Not given"}</Info>
                    <Info label="Asked about">{item.interest || "Not given"}</Info>
                    {item.budget ? <Info label="Approx. budget">{item.budget}</Info> : null}
                    <Info label="Consent">{item.consentAt ? `Given ${formatDateTime(item.consentAt)}` : "Not recorded"}</Info>
                  </dl>
                  <div className="mt-5">
                    <p className="text-xs font-semibold tracking-wide text-muted uppercase">Project details</p>
                    <p className="mt-2 max-w-[75ch] text-[0.95rem] leading-relaxed break-words whitespace-pre-wrap">{item.message}</p>
                  </div>
                  <div className="mt-6 flex flex-wrap gap-2">
                    <a href={`mailto:${item.email}?subject=${subject}`} className={smallButton("solid")}>
                      Reply by email
                    </a>
                    {wa ? (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className={smallButton()}>
                        WhatsApp ↗
                      </a>
                    ) : null}
                    {item.status !== "new" ? (
                      <button type="button" className={smallButton()} onClick={() => setStatus([item.id], "new")} disabled={pending}>
                        Mark as unread
                      </button>
                    ) : null}
                    {item.status === "archived" ? (
                      <button type="button" className={smallButton()} onClick={() => setStatus([item.id], "read")} disabled={pending}>
                        Move to inbox
                      </button>
                    ) : (
                      <button type="button" className={smallButton()} onClick={() => setStatus([item.id], "archived")} disabled={pending}>
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      className={smallButton("danger")}
                      disabled={pending}
                      onClick={() => {
                        if (window.confirm(`Delete the inquiry from ${item.name}? This can't be undone.`)) run(() => deleteSubmissionAction(item.id));
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="mt-1 break-words">{children}</dd>
    </div>
  );
}
