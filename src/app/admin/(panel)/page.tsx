import type { Metadata } from "next";
import Link from "next/link";
import { Badge, Card, PageHeader, formatDateTime, smallButton } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContent, getContentMeta } from "@/lib/content/repo";
import { listMedia } from "@/lib/media/repo";
import { listSubmissions } from "@/lib/submissions/repo";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  await requireAdmin();
  const [content, meta, media, submissions] = await Promise.all([getContent(), getContentMeta(), listMedia(), listSubmissions()]);
  const { settings } = content;
  const unread = submissions.filter((s) => s.status === "new");
  const thisWeek = countSince(submissions, 7);

  // Things the brief says still need sorting before launch.
  const todo: { label: string; href: string }[] = [];
  if (!settings.phone) todo.push({ label: "Add a phone number", href: "/admin/settings" });
  if (!settings.whatsapp) todo.push({ label: "Add a WhatsApp number", href: "/admin/settings" });
  if (!settings.address) todo.push({ label: "Add the studio address (shows the map)", href: "/admin/settings" });
  if (!settings.privacyUrl) todo.push({ label: "Add a privacy policy link (footer + form consent)", href: "/admin/settings" });
  if (!settings.bookingUrl) todo.push({ label: "Optional: add a booking link for “Book a Free Discovery Call”", href: "/admin/settings" });
  if (!settings.mapQuery) todo.push({ label: "Check the map pin matches your Google Maps listing (Map search text)", href: "/admin/settings" });
  if (!meta.customised.includes("packages")) todo.push({ label: "Approve the package inclusions (they are draft examples)", href: "/admin/content?section=packages" });
  if (!meta.customised.includes("work")) todo.push({ label: "Confirm client permission for each project in Our Work", href: "/admin/content?section=work" });
  if (!content.hero.reels.some((r) => r.media.src)) todo.push({ label: "Add a reel to the hero", href: "/admin/content?section=hero" });
  if (content.work.items.some((w) => !w.media.src)) todo.push({ label: "Add photos or videos to every project", href: "/admin/content?section=work" });

  const stats = [
    { label: "New inquiries", value: unread.length, href: "/admin/submissions?status=new" },
    { label: "Inquiries this week", value: thisWeek, href: "/admin/submissions" },
    { label: "Photos & videos", value: media.length, href: "/admin/media" },
  ];

  return (
    <>
      <PageHeader
        title="Welcome back"
        description={meta.updatedAt ? `Content last updated ${formatDateTime(meta.updatedAt)}.` : "The site is showing its original content — nothing has been edited yet."}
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

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <Card className="p-5 sm:p-6 lg:col-span-3">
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

        <Card className="p-5 sm:p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-bold">Before launch</h2>
          {todo.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Everything is filled in. Nice.</p>
          ) : (
            <>
              <p className="mt-1 text-sm text-muted">Open items from the client brief.</p>
              <ul className="mt-4 space-y-2">
                {todo.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="flex items-start gap-3 rounded-xl px-2 py-1.5 text-sm hover:bg-[#faf8f4]">
                      <span aria-hidden="true" className="mt-1 size-3.5 shrink-0 rounded-full border-2 border-gold" />
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>
    </>
  );
}

function countSince(items: { createdAt: string }[], days: number) {
  const since = Date.now() - days * 24 * 3600 * 1000;
  return items.filter((item) => new Date(item.createdAt).getTime() > since).length;
}
