import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const adminSessionCookie = "admin_session";
export const adminSessionPath = "/admin";
export const adminSessionMaxAge = 60 * 60 * 8;
const issuer = "ay-web-porto";
const audience = "admin";
const algorithm = "HS256";

function signingKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) return null;
  return new TextEncoder().encode(secret);
}

export async function createAdminToken(adminId: string) {
  const key = signingKey();
  if (!key) throw new Error("ADMIN_SESSION_SECRET is missing or too short");

  const issuedAt = Math.floor(Date.now() / 1000);
  return new SignJWT({})
    .setProtectedHeader({ alg: algorithm, typ: "JWT" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(adminId)
    .setIssuedAt(issuedAt)
    .setExpirationTime(issuedAt + adminSessionMaxAge)
    .sign(key);
}

export async function readAdminSession() {
  const key = signingKey();
  const token = (await cookies()).get(adminSessionCookie)?.value;
  if (!key || !token) return null;

  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: [algorithm],
      issuer,
      audience,
      requiredClaims: ["sub", "iat", "exp"],
    });
    return payload.sub ? { adminId: payload.sub } : null;
  } catch {
    return null;
  }
}
