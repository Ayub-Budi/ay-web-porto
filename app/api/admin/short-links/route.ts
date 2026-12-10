import { z } from "zod";
import { insertShortLink, listShortLinks } from "@/infrastructure/short-links";
import { shortLinkDestinationSchema, shortLinkSlugSchema } from "@/lib/short-link-schema";
import { adminJson, isJsonRequest, withAdminApi } from "../response";

const createSchema = z.strictObject({
  slug: shortLinkSlugSchema,
  target_url: shortLinkDestinationSchema,
});

export function GET(request: Request) {
  return withAdminApi(request, async (adminId) => adminJson({ data: await listShortLinks(adminId) }));
}

export function POST(request: Request) {
  return withAdminApi(request, async (adminId) => {
    if (!isJsonRequest(request)) return adminJson({ message: "Gunakan format JSON." }, 415);
    const result = createSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return adminJson({ message: "Periksa isian short link.", errors: z.flattenError(result.error) }, 400);

    const link = await insertShortLink(adminId, result.data.slug, result.data.target_url);
    if (!link) return adminJson({ message: "Slug ini sudah digunakan." }, 409);
    return adminJson({ data: link }, 201);
  });
}
