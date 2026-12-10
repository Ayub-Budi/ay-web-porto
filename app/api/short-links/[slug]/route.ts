import { findShortLink } from "@/infrastructure/short-links";
import { parseShortLinkDestination } from "@/lib/short-link-destination";
import { isShortLinkSlug } from "@/lib/short-link-slug";

const headers = { "Cache-Control": "no-store" };

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!isShortLinkSlug(slug)) {
    return new Response("Short link tidak ditemukan.", { status: 404, headers });
  }

  try {
    const destination = await findShortLink(slug);
    const url = destination && parseShortLinkDestination(destination);
    if (!url) {
      return new Response("Short link tidak ditemukan.", { status: 404, headers });
    }

    return new Response(null, { status: 302, headers: { ...headers, Location: url.href } });
  } catch {
    return new Response("Short link sedang tidak tersedia.", { status: 503, headers });
  }
}

export const HEAD = GET;
