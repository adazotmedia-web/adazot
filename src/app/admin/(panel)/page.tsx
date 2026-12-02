import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, PageHeader, formatDateTime, smallButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContentMeta } from "@/lib/content/repo";
import { listMedia } from "@/lib/media/repo";
import { listSubmissions } from "@/lib/submissions/repo";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireAdmin();
  const [meta, media, submissions] = await Promise.all([getContentMeta(), listMedia(), listSubmissions()]);
  const unread = submissions.filter((s) => s.status === "new");
  const thisWeek = countSince(submissions, 7);

  const stats = [
    { label: "New inquiries", value: unread.length, href: "/admin/submissions?status=new" },
    { label: "Inquiries this week", value: thisWeek, href: "/admin/submissions" },
    { label: "Photos & videos", value: media.length, href: "/admin/media" },
  ];

  return (
    <>
      <PageHeader
        title="Welcome back"
        description={meta.updatedAt ? `Content last updated ${formatDateTime(meta.updatedAt)}.` : "The site is showing its original content. Nothing has been edited yet."}
        actions={
          <a href="/" target="_blank" rel="noopener" className={smallButton()}>
            View website ↗
          </a>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.href} className="rounded-2xl border border-line bg-white p-5 transition-colors hover:border-ink/40">
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-2 font-display text-4xl font-bold tracking-[-0.03em]">{stat.value}</p>
          </Link>
        ))}
      </div>

      <Card className="mt-8 p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">Latest inquiries</h2>
          <Link href="/admin/submissions" className="text-sm font-semibold underline-offset-4 hover:underline">
            See all
          </Link>
        </div>
        {submissions.length === 0 ? (
          <p className="mt-6 rounded-xl bg-[#faf8f4] p-6 text-center text-sm text-muted">No inquiries yet. They&apos;ll appear here as soon as someone sends the quote form.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {submissions.slice(0, 5).map((s) => (
              <li key={s.id}>
                <Link href={`/admin/submissions?open=${s.id}`} className="flex items-center gap-3 py-3 hover:opacity-80">
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate font-semibold">{s.name}</span>
                      {s.status === "new" ? <Badge tone="new">New</Badge> : null}
                    </span>
                    <span className="block truncate text-sm text-muted">{s.interest || s.message}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">{formatDateTime(s.createdAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </>
  );
}

function countSince(items: { createdAt: string }[], days: number) {
  const since = Date.now() - days * 24 * 3600 * 1000;
  return items.filter((item) => new Date(item.createdAt).getTime() > since).length;
}
