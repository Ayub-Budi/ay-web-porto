import { neon } from "@neondatabase/serverless";
import { compare } from "bcryptjs";
import { NextResponse } from "next/server";
import { loginSchema } from "@/app/admin/login/schema";
import {
  adminSessionCookies,
  adminSessionMaxAge,
  createAdminToken,
} from "@/app/admin/session";

const dummyHash = "$2b$10$13OD0IEZvdwJjmI.Hij6h.985NoEXWta20O0sTyZ.kYtqVLaZXVb.";
const bcryptHash = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const headers = { "Cache-Control": "no-store" };

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type")?.split(";")[0].trim();
  if (contentType !== "application/json") {
    return NextResponse.json({ message: "Gunakan format JSON." }, { status: 415, headers });
  }

  const body: unknown = await request.json().catch(() => null);
  const result = loginSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json({ message: "Periksa isian login Anda." }, { status: 400, headers });
  }

  const { identifier, password } = result.data;
  try {
    const databaseUrl = process.env.DATABASE_URL;
    if (!databaseUrl) throw new Error("DATABASE_URL is missing");

    const sql = neon(databaseUrl);
    const rows = await sql`
      SELECT id, password
      FROM public.admin_users
      WHERE username = ${identifier} OR lower(email) = lower(${identifier})
      LIMIT 2
    `;
    const admin = rows.length === 1 ? rows[0] : undefined;
    const hash = typeof admin?.password === "string" && bcryptHash.test(admin.password)
      ? admin.password
      : null;
    const matches = await compare(password, hash ?? dummyHash);
    if (!admin || !hash || !matches) {
      return NextResponse.json({ message: "Username, email, atau kata sandi salah." }, { status: 401, headers });
    }

    const token = await createAdminToken(admin.id);
    const response = NextResponse.json({ success: true }, { headers });
    for (const { name, path } of adminSessionCookies) {
      response.cookies.set(name, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path,
        maxAge: adminSessionMaxAge,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ message: "Login sedang tidak tersedia. Coba lagi nanti." }, { status: 503, headers });
  }
}
