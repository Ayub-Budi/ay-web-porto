import Link from "next/link";

const control = "inline-flex min-h-9 items-center rounded-lg border border-slate-200 px-3 text-sm font-semibold";

export function Pagination({
  page,
  pages,
  hrefFor,
}: {
  page: number;
  pages: number;
  hrefFor: (page: number) => string;
}) {
  return (
    <nav aria-label="Paginasi" className="flex flex-wrap items-center gap-2">
      {page > 1
        ? <Link href={hrefFor(page - 1)} className={`${control} text-admin-accent hover:bg-indigo-50`}>Sebelumnya</Link>
        : <span className={`${control} text-admin-muted`} aria-disabled="true">Sebelumnya</span>}
      <span className="px-1 text-sm font-semibold text-admin-muted" aria-current="page">{page} / {pages}</span>
      {page < pages
        ? <Link href={hrefFor(page + 1)} className={`${control} text-admin-accent hover:bg-indigo-50`}>Berikutnya</Link>
        : <span className={`${control} text-admin-muted`} aria-disabled="true">Berikutnya</span>}
    </nav>
  );
}
