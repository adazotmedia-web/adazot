import type { Metadata } from "next";
import Link from "next/link";
import { SubmissionList } from "@/components/admin/SubmissionList";
import { PageHeader, inputClass, smallButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContent } from "@/lib/content/repo";
import { listSubmissions } from "@/lib/submissions/repo";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Inquiries" };

const TABS = [
  { key: "inbox", label: "Inbox" },
  { key: "new", label: "Unread" },
  { key: "archived", label: "Archived" },
] as const;

export default async function SubmissionsPage({ searchParams }: { searchParams: Promise<{ status?: string; open?: string; q?: string }> }) {
  await requireAdmin();
  const { status = "inbox", open, q = "" } = await searchParams;
  const [all, content] = await Promise.all([listSubmissions(), getContent()]);

  const counts = {
    inbox: all.filter((s) => s.status !== "archived").length,
    new: all.filter((s) => s.status === "new").length,
    archived: all.filter((s) => s.status === "archived").length,
  };
  const query = q.trim().toLowerCase();
  const items = all
    .filter((s) => (status === "new" ? s.status === "new" : status === "archived" ? s.status === "archived" : s.status !== "archived"))
    .filter((s) => !query || [s.name, s.email, s.company, s.interest, s.budget ?? "", s.message, s.phone].some((v) => v.toLowerCase().includes(query)));

  return (
    <>
      <PageHeader
        title="Inquiries"
        description="Everything sent through the inquiry form on the website."
        actions={
          all.length ? (
            <a href="/api/admin/submissions/export" className={smallButton()} download>
              Download CSV
            </a>
          ) : null
        }
      />

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <nav aria-label="Filter inquiries" className="flex gap-1 rounded-full border border-line bg-white p-1">
          {TABS.map((tab) => (
            <Link
              key={tab.key}
              href={`/admin/submissions?status=${tab.key}`}
              aria-current={status === tab.key ? "page" : undefined}
              className={cn("rounded-full px-3.5 py-1.5 text-sm font-semibold", status === tab.key ? "bg-ink text-cream" : "text-muted hover:text-ink")}
            >
              {tab.label} <span className="font-normal opacity-70">{counts[tab.key]}</span>
            </Link>
          ))}
        </nav>
        <form role="search" className="flex gap-2" action="/admin/submissions">
          <input type="hidden" name="status" value={status} />
          <label htmlFor="sub-search" className="sr-only">
            Search inquiries
          </label>
          <input id="sub-search" name="q" defaultValue={q} placeholder="Search name, email, message…" className={cn(inputClass(), "w-64 py-2 text-sm")} />
          <button type="submit" className={smallButton()}>
            Search
          </button>
        </form>
      </div>

      <SubmissionList key={`${status}-${query}`} items={items} openId={open} businessName={content.settings.businessName} />
    </>
  );
}
