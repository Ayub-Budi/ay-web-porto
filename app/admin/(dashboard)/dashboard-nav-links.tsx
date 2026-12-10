"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";

const links = [
  { href: "/admin", icon: "dashboard-line", label: "Ringkasan" },
  { href: "/admin/short-links", icon: "link", label: "Short link" },
];

export function DashboardNavLinks() {
  const pathname = usePathname();
  return links.map(({ href, icon, label }) => {
    const active = pathname === href;
    return (
      <Link
        key={href}
        href={href}
        aria-current={active ? "page" : undefined}
        className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium lg:gap-3 ${
          active ? "bg-indigo-50 text-admin-accent" : "text-admin-muted hover:bg-slate-100"
        }`}
      >
        <Icon name={icon} className="text-lg leading-none" />
        {label}
      </Link>
    );
  });
}
