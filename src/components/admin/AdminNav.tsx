"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/content", label: "Page content" },
  { href: "/admin/media", label: "Photos & videos" },
  { href: "/admin/submissions", label: "Inquiries" },
  { href: "/admin/settings", label: "Business details" },
];

export function AdminNav({ unread }: { unread: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin">
      <ul className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
        {ITEMS.map((item) => {
          const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition-colors",
                  active ? "bg-cream text-ink" : "text-cream/75 hover:bg-cream/10 hover:text-cream",
                )}
              >
                {item.label}
                {item.href === "/admin/submissions" && unread > 0 ? (
                  <span className="rounded-full bg-gold px-1.5 font-mono text-[0.68rem] font-bold text-ink" aria-label={`${unread} new`}>
                    {unread}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
