import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/ui/Brand";
import { getAuthConfig } from "@/lib/auth/password";
import { getAdminSession } from "@/lib/auth/session";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function LoginPage() {
  if (await getAdminSession()) redirect("/admin");
  const config = getAuthConfig();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-[#f4f1ea] px-5 py-16">
      <div className="w-full max-w-[400px]">
        <div className="mb-8 flex justify-center">
          <Logo variant="color" alt="Adazot" className="h-14 w-auto" preload />
        </div>
        <div className="rounded-3xl border border-line bg-white p-8 shadow-[0_30px_60px_-40px_rgba(27,26,21,0.4)]">
          <h1 className="font-display text-2xl font-bold tracking-[-0.02em]">Sign in to the site editor</h1>
          <p className="mt-1.5 text-sm text-muted">Update text, photos and videos, and read new inquiries.</p>
          {config.ok ? (
            <LoginForm />
          ) : (
            <div role="alert" className="mt-6 rounded-2xl border border-plum/30 bg-plum/5 p-4 text-sm text-plum">
              <p className="font-semibold">The admin isn&apos;t set up yet.</p>
              <p className="mt-1">{config.reason}</p>
            </div>
          )}
        </div>
        <p className="mt-6 text-center text-xs text-muted">
          <Link href="/" className="underline-offset-4 hover:underline">
            ← Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
