import { locales } from "@/i18n/config";

const reservedSlugs = new Set<string>([...locales, "admin", "api", "about"]);
export const shortLinkSlugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const shortLinkSlugMaxLength = 64;

export function isReservedShortLinkSlug(slug: string) {
  return reservedSlugs.has(slug);
}

export function isShortLinkSlug(slug: string) {
  return slug.length <= shortLinkSlugMaxLength
    && shortLinkSlugPattern.test(slug)
    && !isReservedShortLinkSlug(slug);
}
