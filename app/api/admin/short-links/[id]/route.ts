import { z } from "zod";
import {
  deleteAdminShortLink,
  getAdminShortLink,
  updateAdminShortLink,
} from "@/infrastructure/short-links";
import { shortLinkDestinationSchema } from "@/lib/short-link-schema";
import { adminApiHeaders, adminJson, isJsonRequest, withAdminApi } from "../../response";

type Context = { params: Promise<{ id: string }> };

const linkId = z.guid();
const updateSchema = z.strictObject({
  target_url: shortLinkDestinationSchema.optional(),
  active: z.boolean().optional(),
}).refine(({ target_url, active }) => target_url !== undefined || active !== undefined, {
  message: "Isi target_url atau active.",
});

function invalidId() {
  return adminJson({ message: "ID short link tidak valid." }, 400);
}

function notFound() {
  return adminJson({ message: "Short link tidak ditemukan." }, 404);
}

export function GET(request: Request, { params }: Context) {
  return withAdminApi(request, async (adminId) => {
    const id = linkId.safeParse((await params).id);
    if (!id.success) return invalidId();
    const link = await getAdminShortLink(adminId, id.data);
    return link ? adminJson({ data: link }) : notFound();
  });
}

export function PATCH(request: Request, { params }: Context) {
  return withAdminApi(request, async (adminId) => {
    const id = linkId.safeParse((await params).id);
    if (!id.success) return invalidId();
    if (!isJsonRequest(request)) return adminJson({ message: "Gunakan format JSON." }, 415);

    const result = updateSchema.safeParse(await request.json().catch(() => null));
    if (!result.success) return adminJson({ message: "Periksa perubahan short link.", errors: z.flattenError(result.error) }, 400);

    const link = await updateAdminShortLink(adminId, id.data, result.data);
    return link ? adminJson({ data: link }) : notFound();
  });
}

export function DELETE(request: Request, { params }: Context) {
  return withAdminApi(request, async (adminId) => {
    const id = linkId.safeParse((await params).id);
    if (!id.success) return invalidId();
    const removed = await deleteAdminShortLink(adminId, id.data);
    return removed ? new Response(null, { status: 204, headers: adminApiHeaders }) : notFound();
  });
}
