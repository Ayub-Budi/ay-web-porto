import Link from "next/link";
import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ComingSoonBadge } from "@/components/ui/coming-soon-badge";
import { Icon } from "@/components/ui/icon";
import { adminSessionCookie, adminSessionPath } from "../session";

const navigation = [
  { icon: "briefcase-4-line", label: "Pengalaman" },
  { icon: "folder-3-line", label: "Proyek" },
];

async function signOut() {
  "use server";
  (await cookies()).set(adminSessionCookie, "", {
    path: adminSessionPath,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
  });
  redirect("/admin/login");
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-0 flex flex-col overflow-clip lg:grid lg:grid-cols-[228px_minmax(0,1fr)] lg:grid-rows-[minmax(0,1fr)]">
      <aside className="shrink-0 border-b border-slate-200 bg-white lg:flex lg:flex-col lg:border-r lg:border-b-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-4 lg:contents">
          <Link href="/admin" className="flex w-fit items-center gap-3 rounded-lg lg:mx-5 lg:mt-7">
            <span className="grid size-10 shrink-0 place-items-center rounded-[13px] bg-admin-accent text-xl text-white">
              <Icon name="layout-grid-line" />
            </span>
            <span>
              <span className="block text-sm leading-5 font-bold">Portofolio</span>
              <span className="block text-xs text-admin-muted">Ruang admin</span>
            </span>
          </Link>

          <nav aria-label="Navigasi admin" className="order-last flex w-full flex-wrap gap-1 lg:order-0 lg:mt-10 lg:grid lg:px-4">
            <Link
              href="/admin#ringkasan"
              aria-current="page"
              className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2.5 text-sm font-medium text-admin-accent lg:gap-3"
            >
              <Icon name="dashboard-line" className="text-lg leading-none" />
              Ringkasan
            </Link>
            {navigation.map(({ icon, label }) => (
              <span
                key={label}
                role="link"
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-admin-muted lg:gap-3"
              >
                <Icon name={icon} className="text-lg leading-none" />
                {label}
                <span className="ml-auto"><ComingSoonBadge /></span>
              </span>
            ))}
          </nav>

          <form action={signOut} className="lg:mx-4 lg:mt-auto lg:mb-5 lg:border-t lg:border-slate-200 lg:pt-4">
            <Button type="submit" variant="text" className="flex items-center gap-2 py-2 hover:bg-indigo-50 lg:w-full lg:gap-3">
              <Icon name="logout-box-r-line" className="text-lg leading-none" />
              Keluar
            </Button>
          </form>
        </div>
      </aside>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <header className="flex min-h-17 shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-7 xl:px-9">
          <span className="text-sm font-semibold">Dashboard admin</span>
          <Link
            href="/id"
            prefetch={false}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-admin-accent hover:bg-indigo-50"
          >
            Lihat portofolio
            <Icon name="arrow-right-up-line" />
          </Link>
        </header>
        <main
          aria-label="Konten dashboard"
          tabIndex={0}
          className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-y-contain scroll-pt-5 [scrollbar-color:#6576d8_#eff2fc] [scrollbar-width:thin] focus-visible:-outline-offset-2 sm:scroll-pt-7"
        >
          <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-5 sm:px-7 sm:py-7 xl:px-9">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
