import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";

export type ShortLink = {
  id: string;
  slug: string;
  target_url: string;
  active: boolean;
};

const shortLinksPageSize = 10;

export type ShortLinkFilters = {
  query: string;
  status: "all" | "active" | "inactive";
  page: number;
};

export type ShortLinksPage = {
  links: ShortLink[];
  total: number;
  active: number;
  matched: number;
  page: number;
  pageSize: number;
};

function database() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing");
  return neon(url);
}

export async function findShortLink(slug: string) {
  const sql = database();
  const links = await sql`
    SELECT target_url FROM public.short_links
    WHERE slug = ${slug} AND is_active::text = 'true'
    LIMIT 2
  `;
  return links.length === 1 && typeof links[0].target_url === "string" ? links[0].target_url : null;
}

export async function listShortLinks(adminId: string): Promise<ShortLink[]> {
  const sql = database();
  const rows = await sql`
    SELECT id, slug, target_url, is_active::text = 'true' AS active
    FROM public.short_links
    WHERE id_admin = ${adminId}::uuid
    ORDER BY created_at DESC, slug ASC
  `;
  return rows.map(({ id, slug, target_url, active }) => ({ id, slug, target_url, active }));
}

export async function getShortLinksPage(
  adminId: string,
  { query, status, page }: ShortLinkFilters,
): Promise<ShortLinksPage> {
  const sql = database();
  const [result] = await sql`
    WITH owned AS (
      SELECT id, slug, target_url, created_at, is_active::text IS NOT DISTINCT FROM 'true' AS active
      FROM public.short_links
      WHERE id_admin = ${adminId}::uuid
    ), filtered AS (
      SELECT * FROM owned
      WHERE (${status} = 'all' OR active = (${status} = 'active'))
        AND (strpos(lower('/' || slug), lower(${query})) > 0
          OR strpos(lower(target_url), lower(${query})) > 0)
    ), totals AS (
      SELECT count(*)::int AS total, count(*) FILTER (WHERE active)::int AS active,
             (SELECT count(*)::int FROM filtered) AS matched
      FROM owned
    ), bounds AS (
      SELECT *, least(${page}::int, greatest(1, (matched - 1) / ${shortLinksPageSize}::int + 1)) AS page
      FROM totals
    ), page_rows AS (
      SELECT * FROM filtered
      ORDER BY created_at DESC NULLS LAST, slug, id
      LIMIT ${shortLinksPageSize}
      OFFSET (SELECT (page - 1) * ${shortLinksPageSize}::int FROM bounds)
    )
    SELECT *, ${shortLinksPageSize}::int AS "pageSize", (
      SELECT COALESCE(
        json_agg(json_build_object('id', id, 'slug', slug, 'target_url', target_url, 'active', active)
          ORDER BY created_at DESC NULLS LAST, slug, id), '[]'::json
      )
      FROM page_rows
    ) AS links
    FROM bounds
  `;
  return result as ShortLinksPage;
}

export async function insertShortLink(adminId: string, slug: string, destination: string): Promise<ShortLink | null> {
  const sql = database();
  // Public paths are shared across admins. Lock the slug before checking for a duplicate.
  const [, rows] = await sql.transaction([
    sql`SELECT pg_advisory_xact_lock(17356112, hashtext(${slug}))`,
    sql`
      INSERT INTO public.short_links (id, id_admin, slug, target_url, is_active, created_at, updated_at)
      SELECT ${randomUUID()}::uuid, ${adminId}::uuid, ${slug}, ${destination}, 'true', now(), now()
      WHERE NOT EXISTS (SELECT 1 FROM public.short_links WHERE slug = ${slug})
      ON CONFLICT DO NOTHING
      RETURNING id, slug, target_url, is_active::text = 'true' AS active
    `,
  ], { isolationLevel: "ReadCommitted" });
  return (rows[0] as ShortLink | undefined) ?? null;
}

export async function getAdminShortLink(adminId: string, id: string): Promise<ShortLink | null> {
  const sql = database();
  const [row] = await sql`
    SELECT id, slug, target_url, is_active::text = 'true' AS active
    FROM public.short_links
    WHERE id_admin = ${adminId}::uuid AND id = ${id}::uuid
  `;
  return (row as ShortLink | undefined) ?? null;
}

export async function updateAdminShortLink(
  adminId: string,
  id: string,
  changes: { target_url?: string; active?: boolean },
): Promise<ShortLink | null> {
  const sql = database();
  const active = changes.active === undefined ? null : String(changes.active);
  const [row] = await sql`
    UPDATE public.short_links
    SET target_url = COALESCE(${changes.target_url ?? null}, target_url),
        is_active = COALESCE(${active}, is_active),
        updated_at = now()
    WHERE id_admin = ${adminId}::uuid AND id = ${id}::uuid
    RETURNING id, slug, target_url, is_active::text = 'true' AS active
  `;
  return (row as ShortLink | undefined) ?? null;
}

export async function deleteAdminShortLink(adminId: string, id: string) {
  const sql = database();
  const rows = await sql`
    DELETE FROM public.short_links
    WHERE id_admin = ${adminId}::uuid AND id = ${id}::uuid
    RETURNING id
  `;
  return rows.length > 0;
}
