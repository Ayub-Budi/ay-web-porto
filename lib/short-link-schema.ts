import { z } from "zod";
import { parseShortLinkDestination } from "./short-link-destination";
import { isReservedShortLinkSlug, shortLinkSlugMaxLength, shortLinkSlugPattern } from "./short-link-slug";

export const shortLinkSlugSchema = z.string().trim().toLowerCase()
  .max(shortLinkSlugMaxLength, "Slug maksimal 64 karakter.")
  .regex(shortLinkSlugPattern, "Gunakan huruf, angka, atau tanda hubung di antara kata.")
  .refine((value) => !isReservedShortLinkSlug(value), "Path ini sudah dipakai oleh situs.");

export const shortLinkDestinationSchema = z.string().trim()
  .max(2048, "URL tujuan terlalu panjang.")
  .transform((value, context) => {
    const url = parseShortLinkDestination(value);
    if (!url) {
      context.addIssue({ code: "custom", message: "Masukkan URL tujuan yang diawali http:// atau https://." });
      return z.NEVER;
    }
    return url.href;
  })
  .pipe(z.string().max(2048, "URL tujuan terlalu panjang."));
