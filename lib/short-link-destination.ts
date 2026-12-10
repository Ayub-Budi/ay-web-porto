export function parseShortLinkDestination(value: string) {
  if (!/^https?:\/\//i.test(value)) return null;

  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return null;
    return url;
  } catch {
    return null;
  }
}
