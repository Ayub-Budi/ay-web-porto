"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Panel } from "@/components/ui/panel";
import type { ShortLink, ShortLinkFilters, ShortLinksPage } from "@/infrastructure/short-links";
import { CopyLinkButton } from "./copy-link-button";
import { LinkModal } from "./link-modal";

const basePath = "/admin/short-links";
const countFormat = new Intl.NumberFormat("id-ID");

function pageHref(filters: ShortLinkFilters, page: number) {
  const query = new URLSearchParams();
  if (filters.query) query.set("q", filters.query);
  if (filters.status !== "all") query.set("status", filters.status);
  if (page > 1) query.set("page", String(page));
  const search = query.toString();
  return search ? `${basePath}?${search}` : basePath;
}

export function ShortLinksDashboard({
  filters,
  result,
}: {
  filters: ShortLinkFilters;
  result: ShortLinksPage | null;
}) {
  const [editing, setEditing] = useState<ShortLink | "new" | null>(null);
  const [notice, setNotice] = useState("");
  const filtered = filters.query !== "" || filters.status !== "all";
  const counts = [
    { label: "Total tautan", count: result?.total, icon: "links-line", color: "bg-indigo-50 text-admin-accent" },
    { label: "Tautan aktif", count: result?.active, icon: "checkbox-circle-line", color: "bg-emerald-50 text-emerald-700" },
    { label: "Tautan nonaktif", count: result ? result.total - result.active : undefined, icon: "pause-circle-line", color: "bg-slate-100 text-admin-muted" },
  ];

  function openEditor(link: ShortLink | "new") {
    setNotice("");
    setEditing(link);
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Short link</h1>
          <p className="mt-1 text-sm text-admin-muted">Kelola tautan singkat di domain portofolio Anda.</p>
        </div>
        <Button className="inline-flex min-h-11! items-center gap-2" onClick={() => openEditor("new")}>
          <Icon name="add-line" className="text-lg leading-none" />
          Buat short link
        </Button>
      </div>

      <dl className="grid gap-3 sm:grid-cols-3 sm:gap-4">
        {counts.map(({ label, count, icon, color }) => (
          <div key={label} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div>
              <dt className="text-sm font-medium text-admin-muted">{label}</dt>
              <dd className="mt-1 text-3xl leading-tight font-bold tracking-tight tabular-nums">
                {count === undefined ? "—" : countFormat.format(count)}
              </dd>
            </div>
            <span className={`grid size-10 shrink-0 place-items-center rounded-xl text-xl ${color}`}>
              <Icon name={icon} />
            </span>
          </div>
        ))}
      </dl>

      {notice && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">{notice}</p>}

      <Panel aria-labelledby="link-list" className="overflow-hidden">
        <div className="flex flex-wrap items-end justify-between gap-4 p-4 sm:p-5">
          <h2 id="link-list" className="text-lg font-bold tracking-tight">Daftar short link</h2>
          <form key={`${filters.query}:${filters.status}`} action={basePath} method="get" className="flex w-full flex-wrap items-center gap-2 xl:w-auto">
            <label className="relative min-w-40 flex-1">
              <span className="sr-only">Cari slug atau URL tujuan</span>
              <Icon name="search-line" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-admin-muted" />
              <Input name="q" type="search" maxLength={200} defaultValue={filters.query} placeholder="Cari slug atau URL" className="min-h-10! py-2! ps-9 text-sm! xl:w-56" />
            </label>
            <label>
              <span className="sr-only">Status tautan</span>
              <select name="status" defaultValue={filters.status} className="min-h-10 rounded-[10px] border border-slate-300 bg-white px-3 text-sm">
                <option value="all">Semua status</option>
                <option value="active">Aktif</option>
                <option value="inactive">Nonaktif</option>
              </select>
            </label>
            <Button type="submit" className="min-h-10! text-sm">Terapkan</Button>
            {filtered && <Link href={basePath} className="rounded-lg px-2 py-2 text-sm font-semibold text-admin-accent hover:bg-indigo-50">Reset</Link>}
          </form>
        </div>

        {result === null ? (
          <p role="alert" className="border-t border-slate-100 px-5 py-8 text-sm text-red-700">Daftar short link tidak dapat dimuat.</p>
        ) : result.links.length === 0 ? (
          <div className="grid justify-items-center gap-2 border-t border-slate-100 px-5 py-10 text-center">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-lg text-admin-accent">
              <Icon name={filtered ? "search-line" : "links-line"} />
            </span>
            <p className="font-semibold">{filtered ? "Tidak ada tautan yang cocok" : "Belum ada short link"}</p>
            <p className="text-sm text-admin-muted">{filtered ? "Ubah kata kunci atau pilih status lain." : "Buat tautan pertama lewat tombol di atas."}</p>
          </div>
        ) : (
          <>
            <div className="hidden grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_7rem_8rem] gap-4 border-y border-slate-200 bg-[#f7f8fd] px-5 py-2.5 text-xs font-semibold text-admin-muted md:grid" aria-hidden="true">
              <span>Slug</span><span>URL tujuan</span><span>Status</span><span className="text-right">Aksi</span>
            </div>
            <ul className="divide-y divide-slate-100 border-t border-slate-100 md:border-t-0">
              {result.links.map((link) => (
                <li key={link.id} className="grid gap-2 px-4 py-3.5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)_7rem_8rem] md:items-center md:gap-4 md:px-5">
                  <div className="min-w-0 text-sm font-semibold">
                    {link.active ? (
                      <a href={`/${link.slug}`} target="_blank" rel="noopener noreferrer" className="break-all text-admin-accent hover:underline">
                        /{link.slug} <Icon name="arrow-right-up-line" />
                      </a>
                    ) : <span className="break-all">/{link.slug}</span>}
                  </div>
                  <p className="min-w-0 break-all text-sm text-admin-muted">{link.target_url}</p>
                  <span className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${link.active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-admin-muted"}`}>
                    {link.active ? "Aktif" : "Nonaktif"}
                  </span>
                  <div className="flex items-center gap-1 md:justify-end">
                    {link.active && <CopyLinkButton slug={link.slug} />}
                    <Button variant="text" className="py-2 hover:bg-indigo-50" aria-label={`Edit /${link.slug}`} onClick={() => openEditor(link)}>Edit</Button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 p-4 sm:px-5">
              <p className="text-sm text-admin-muted">
                {countFormat.format((result.page - 1) * result.pageSize + 1)}–{countFormat.format((result.page - 1) * result.pageSize + result.links.length)} dari {countFormat.format(result.matched)} tautan
              </p>
              {result.matched > result.pageSize && (
                <Pagination page={result.page} pages={Math.ceil(result.matched / result.pageSize)} hrefFor={(page) => pageHref(filters, page)} />
              )}
            </div>
          </>
        )}
      </Panel>

      {editing && (
        <LinkModal
          link={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            setNotice(message);
          }}
        />
      )}
    </>
  );
}
