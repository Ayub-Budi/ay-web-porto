import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim()
    .min(1, "Masukkan username atau email.")
    .max(254, "Username atau email terlalu panjang."),
  password: z.string()
    .min(1, "Masukkan kata sandi.")
    .refine((value) => new TextEncoder().encode(value).length <= 72, "Kata sandi maksimal 72 byte."),
});
