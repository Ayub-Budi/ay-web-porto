import { randomUUID } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { hash, truncates } from "bcryptjs";
import { z } from "zod";

const seedSchema = z.object({
  username: z.string().trim().max(254).regex(
    /^[a-z0-9_]+$/,
    "Username hanya boleh berisi huruf kecil, angka, dan garis bawah.",
  ),
  email: z.string().trim().toLowerCase().pipe(z.email().max(254)),
  password: z.string().min(8, "Kata sandi harus berisi minimal 8 karakter.")
    .refine((value) => !truncates(value), "Kata sandi maksimal 72 byte."),
});

async function seedAdmin() {
  const result = seedSchema.safeParse({
    username: process.env.SEED_ADMIN_USERNAME ?? "",
    email: process.env.SEED_ADMIN_EMAIL ?? "",
    password: process.env.SEED_ADMIN_PASSWORD ?? "",
  });
  if (!result.success) {
    for (const issue of result.error.issues) {
      console.error(`${issue.path.join(".")}: ${issue.message}`);
    }
    process.exitCode = 1;
    return;
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("DATABASE_URL belum diisi.");
    process.exitCode = 1;
    return;
  }

  const { username, email, password } = result.data;
  const sql = neon(databaseUrl);
  const passwordHash = await hash(password, 12);
  const inserted = await sql`
    INSERT INTO public.admin_users (id, username, email, password, created_at)
    SELECT ${randomUUID()}::uuid, ${username}, ${email}, ${passwordHash}, now()
    WHERE NOT EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE username = ${username} OR lower(email) = ${email}
    )
    ON CONFLICT DO NOTHING
    RETURNING id
  `;

  if (inserted.length) {
    console.log(`Akun admin ${username} berhasil dibuat.`);
    return;
  }

  const existing = await sql`
    SELECT username, email FROM public.admin_users
    WHERE username = ${username} OR lower(email) = ${email}
  `;
  if (existing.length === 1 && existing[0].username === username && existing[0].email === email) {
    console.log(`Akun admin ${username} sudah ada. Kata sandi lama tetap berlaku.`);
    return;
  }

  console.error("Akun gagal dibuat. Periksa apakah username atau email sudah dipakai.");
  process.exitCode = 1;
}

seedAdmin().catch((error) => {
  console.error(`Seed admin gagal (${error.code ?? error.name}).`);
  process.exitCode = 1;
});
