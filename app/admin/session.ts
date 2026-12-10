import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export async function readAdminSession() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  const cookie = (await cookies()).get("admin_session")?.value;
  if (!secret || Buffer.byteLength(secret) < 32 || !cookie) return null;

  const match = /^([a-f0-9-]{36})\.(\d{1,16})\.([a-f0-9]{64})$/i.exec(cookie);
  if (!match) return null;

  const [, adminId, expiresAt, signature] = match;
  if (Number(expiresAt) <= Date.now()) return null;

  const expected = createHmac("sha256", secret)
    .update(`admin:${adminId}.${expiresAt}`)
    .digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex"))) return null;

  return { adminId };
}
