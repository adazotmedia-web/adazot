import type { Metadata } from "next";
import Link from "next/link";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { PageHeader, smallButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContent, getContentMeta } from "@/lib/content/repo";
import { CONTENT_SECTIONS } from "@/lib/content/schema";
import type { SectionKey } from "@/lib/content/types";
import { uploadLimits } from "@/lib/media/limits";
import { listMedia } from "@/lib/media/repo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Page content" };

// Where each section lives on the public page, for the "View on site" link.
const ANCHORS: Partial<Record<SectionKey, string>> = {
  hero: "home",
  marquee: "about",
  about: "about",
  services: "services",
  work: "work",
  process: "process",
  packages: "packages",
  contact: "contact",
  footer: "contact",
  labels: "home",
};

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  await requireAdmin();
  const { section: requested } = await searchParams;
  const section = CONTENT_SECTIONS.find((s) => s.key === requested) ?? CONTENT_SECTIONS[0];
  const [content, meta, media] = await Promise.all([getContent(), getContentMeta(), listMedia()]);

  return (
    <>
      <PageHeader
        title="Page content"
        description="Edit each part of the home page. Changes go live as soon as you press “Save & publish”."
        actions={
          <a href={`/#${ANCHORS[section.key] ?? "top"}`} target="_blank" rel="noopener" className={smallButton()}>
            View on site ↗
          </a>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[210px_1fr] lg:gap-8">
        <nav aria-label="Page sections" className="lg:sticky lg:top-8 lg:self-start">
          <ul className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
            {CONTENT_SECTIONS.map((s, i) => {
              const active = s.key === section.key;
              return (
                <li key={s.key} className="shrink-0">
                  <Link
                    href={`/admin/content?section=${s.key}`}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3 py-2 text-sm whitespace-nowrap transition-colors",
                      active ? "bg-ink font-semibold text-cream" : "text-ink/80 hover:bg-white",
                    )}
                  >
                    <span className={cn("font-mono text-[0.65rem]", active ? "text-gold" : "text-muted")}>{String(i + 1).padStart(2, "0")}</span>
                    {s.label}
                    {meta.customised.includes(s.key) ? (
                      <span className="ml-auto size-1.5 rounded-full bg-olive/60" title="Edited" aria-label="(edited)" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <SectionEditor
          key={section.key}
          section={section}
          initialValue={content[section.key] as unknown as Record<string, unknown>}
          media={media}
          limits={uploadLimits()}
          customised={meta.customised.includes(section.key)}
        />
      </div>
    </>
  );
}
