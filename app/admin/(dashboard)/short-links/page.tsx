import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getShortLinksPage, type ShortLinkFilters } from "@/infrastructure/short-links";
import { readAdminSession } from "../../session";
import { ShortLinksDashboard } from "./short-links-dashboard";

export const metadata: Metadata = { title: "Short link" };

export default async function ShortLinksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; status?: string | string[]; page?: string | string[] }>;
}) {
  const session = await readAdminSession();
  if (!session) redirect("/admin/login");

  const { q, status, page } = await searchParams;
  const pageNumber = typeof page === "string" && /^\d{1,10}$/.test(page) ? Number(page) : 1;
  const filters: ShortLinkFilters = {
    query: typeof q === "string" ? q.trim().slice(0, 200) : "",
    status: status === "active" || status === "inactive" ? status : "all",
    page: Math.min(2147483647, Math.max(1, pageNumber)),
  };
  const result = await getShortLinksPage(session.adminId, filters).catch(() => null);

  return <ShortLinksDashboard filters={filters} result={result} />;
}
