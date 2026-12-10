import { readAdminApiSession } from "@/app/admin/session";

export const adminApiHeaders = { "Cache-Control": "no-store" };

export function adminJson(body: unknown, status = 200) {
  return Response.json(body, { status, headers: adminApiHeaders });
}

export async function withAdminApi(request: Request, handler: (adminId: string) => Promise<Response>) {
  const origin = request.headers.get("origin");
  if (request.method !== "GET" && request.method !== "HEAD" && origin && origin !== new URL(request.url).origin) {
    return adminJson({ message: "Permintaan lintas situs ditolak." }, 403);
  }

  try {
    const session = await readAdminApiSession();
    if (!session) return adminJson({ message: "Silakan login sebagai admin." }, 401);
    return await handler(session.adminId);
  } catch {
    return adminJson({ message: "API admin sedang tidak tersedia." }, 503);
  }
}

export function isJsonRequest(request: Request) {
  return request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() === "application/json";
}
