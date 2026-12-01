"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/shipments", label: "Shipments" },
  { href: "/admin/inquiries", label: "Inquiries" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex items-center gap-1 overflow-x-auto">
      {ITEMS.map((item) => {
        const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "px-3 py-2 rounded-sm font-display font-semibold text-sm whitespace-nowrap transition-colors",
              active ? "bg-brand-tealSoft text-brand-teal" : "text-brand-inkSoft hover:text-brand-ink"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
