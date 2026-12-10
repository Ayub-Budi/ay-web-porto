"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { insertShortLink, updateAdminShortLink } from "@/infrastructure/short-links";
import { shortLinkDestinationSchema, shortLinkSlugSchema } from "@/lib/short-link-schema";
import { readAdminSession } from "../../session";

const schema = z.object({
  slug: shortLinkSlugSchema,
  destination: shortLinkDestinationSchema,
});

export type ShortLinkFormState = {
  errors?: { slug?: string[]; destination?: string[] };
  message?: string;
  saved?: boolean;
  values?: { slug: string; destination: string; active: boolean };
};

export async function saveShortLink(
  id: string | null,
  formData: FormData,
): Promise<ShortLinkFormState> {
  const session = await readAdminSession();
  if (!session) redirect("/admin/login");

  const slug = formData.get("slug");
  const destination = formData.get("destination");
  const values = {
    slug: typeof slug === "string" ? slug : "",
    destination: typeof destination === "string" ? destination : "",
    active: formData.get("active") === "on",
  };

  if (id !== null) {
    const linkId = z.guid().safeParse(id);
    if (!linkId.success) return { message: "ID short link tidak valid.", values };

    const target = shortLinkDestinationSchema.safeParse(values.destination);
    if (!target.success) return { errors: { destination: target.error.issues.map(({ message }) => message) }, values };

    try {
      const updated = await updateAdminShortLink(session.adminId, linkId.data, {
        target_url: target.data,
        active: values.active,
      });
      if (!updated) return { message: "Short link tidak ditemukan.", values };
    } catch {
      return { message: "Perubahan gagal disimpan. Coba lagi nanti.", values };
    }

    revalidatePath("/admin/short-links");
    return { saved: true };
  }

  const result = schema.safeParse(values);
  if (!result.success) return { errors: z.flattenError(result.error).fieldErrors, values };

  try {
    const inserted = await insertShortLink(session.adminId, result.data.slug, result.data.destination);
    if (!inserted) return { errors: { slug: ["Slug ini sudah digunakan."] }, values };
  } catch {
    return { message: "Short link gagal disimpan. Coba lagi nanti.", values };
  }

  revalidatePath("/admin/short-links");
  return { saved: true };
}
