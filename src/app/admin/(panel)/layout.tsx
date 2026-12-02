import type { Metadata } from "next";
import Link from "next/link";
import { AdminNav } from "@/components/admin/AdminNav";
import { Logo } from "@/components/ui/Brand";
import { requireAdmin } from "@/lib/auth/session";
import { listSubmissions } from "@/lib/submissions/repo";
import { logoutAction } from "../actions";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  const unread = (await listSubmissions()).filter((s) => s.status === "new").length;

  return (
    <div className="min-h-dvh bg-[#f4f1ea] lg:grid lg:grid-cols-[260px_1fr]">
      <aside data-theme="dark" className="bg-ink px-4 py-4 text-cream lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-5 lg:py-7">
        <div className="mb-4 flex items-center justify-between lg:mb-10 lg:px-2">
          <Link href="/admin" className="rounded-md">
            <Logo variant="white" alt="Adazot admin" className="h-9 w-auto lg:h-11" />
          </Link>
          <form action={logoutAction} className="lg:hidden">
            <button type="submit" className="rounded-full border border-cream/20 px-3 py-1.5 text-xs font-semibold">
              Sign out
            </button>
          </form>
        </div>
        <AdminNav unread={unread} />
        <div className="mt-auto hidden space-y-3 border-t border-cream/10 pt-5 lg:block">
          <a href="/" target="_blank" rel="noopener" className="flex items-center justify-between rounded-xl px-3.5 py-2 text-sm text-cream/75 hover:bg-cream/10 hover:text-cream">
            View website <span aria-hidden="true">↗</span>
          </a>
          <div className="flex items-center justify-between px-3.5 text-xs text-cream/50">
            <span>Signed in as {session.username}</span>
            <form action={logoutAction}>
              <button type="submit" className="font-semibold text-cream/80 underline-offset-4 hover:text-cream hover:underline">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </aside>
      <main id="admin-main" className="min-w-0 px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
        <div className="mx-auto max-w-[1080px]">{children}</div>
      </main>
    </div>
  );
}
