import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Masukkan username atau email."),
  password: z.string().min(1, "Masukkan kata sandi."),
});
