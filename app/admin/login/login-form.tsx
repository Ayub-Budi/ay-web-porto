"use client";

import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginSchema } from "./schema";

const shapeClass = "absolute rotate-[-36deg] rounded-[47%] bg-[linear-gradient(125deg,#101555_15%,#2742c4_52%,#309ee2_76%,#182b9e_94%)] shadow-[inset_-24px_-20px_65px_#0a144b85,0_20px_65px_#080e5870]";

export default function LoginForm() {
  const [visible, setVisible] = useState(false);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<{ identifier?: string[]; password?: string[] }>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const formData = new FormData(event.currentTarget);
    const result = loginSchema.safeParse({
      identifier: formData.get("identifier") ?? "",
      password: formData.get("password") ?? "",
    });

    if (!result.success) {
      const { fieldErrors } = z.flattenError(result.error);
      setErrors(fieldErrors);
      setStatus("");
      return;
    }

    setErrors({});
    setStatus("");
    setPending(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      if (response.ok) {
        window.location.replace("/admin");
        return;
      }

      const body = await response.json();
      setStatus(body.message ?? "Login gagal. Coba lagi.");
    } catch {
      setStatus("Login gagal. Coba lagi.");
    }

    setPending(false);
  }

  return (
    <main className="grid min-h-svh grid-rows-[auto_1fr] bg-white p-2 font-['Segoe_UI',system-ui,sans-serif] text-[#11182b] [--login-accent:#3838d7] [&_:focus-visible]:outline-(--login-accent) min-[721px]:grid-cols-2 min-[721px]:grid-rows-none">
      <section
        className="relative isolate flex flex-col justify-between gap-7 overflow-hidden rounded-[18px] bg-[#10236a] p-[clamp(30px,5vw,80px)] text-white min-[721px]:gap-12 min-[721px]:rounded-3xl"
        aria-label="Ruang admin portofolio"
      >
        <div
          className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_66%,#279ddd_0%,transparent_35%),linear-gradient(152deg,#101b60_12%,#192dae_48%,#075db1_100%)]"
          aria-hidden="true"
        >
          <div className={`${shapeClass} [inset:-55%_18%_52%_-56%]`} />
          <div className={`${shapeClass} [inset:42%_-39%_-54%_24%]`} />
        </div>
        <div>
          <p className="text-[0.9375rem] text-[#e1ecff]">Ruang admin</p>
          <p className="mt-3.5 max-w-[9em] text-[clamp(2.5rem,5vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.055em]">
            Kelola portofolio Anda.
          </p>
        </div>
        <Link className="self-start text-sm underline-offset-4 hover:underline focus-visible:outline-white!" href="/" prefetch={false}>
          ← Kembali ke portofolio
        </Link>
      </section>

      <section
        className="grid items-start justify-items-center px-5 py-9 min-[721px]:items-center min-[721px]:px-[clamp(24px,5vw,80px)] min-[721px]:py-12"
        aria-labelledby="login-title"
      >
        <div className="w-full max-w-[390px]">
          <h1 id="login-title" className="text-[clamp(2rem,3.4vw,2.875rem)] leading-[1.12] font-[650] tracking-[-0.05em]">
            Masuk sebagai admin
          </h1>
          <p className="mt-3 text-[#525d72]">Gunakan akun admin untuk melanjutkan.</p>

          <form className="mt-8 grid gap-5" method="post" noValidate onSubmit={handleSubmit}>
            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="identifier">Username atau email</label>
              <Input
                id="identifier"
                name="identifier"
                aria-invalid={Boolean(errors.identifier)}
                aria-describedby={errors.identifier ? "identifier-error" : undefined}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Username atau email"
                required
              />
              {errors.identifier && (
                <p id="identifier-error" role="alert" className="text-sm text-red-700">
                  {errors.identifier[0]}
                </p>
              )}
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold" htmlFor="password">Kata sandi</label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className="pe-28"
                  type={visible ? "text" : "password"}
                  autoComplete="current-password"
                  required
                />
                <Button
                  variant="text"
                  className="absolute inset-y-[5px] right-[5px]"
                  onClick={() => setVisible(!visible)}
                  aria-controls="password"
                >
                  {visible ? "Sembunyikan" : "Lihat"}
                </Button>
              </div>
              {errors.password && (
                <p id="password-error" role="alert" className="text-sm text-red-700">
                  {errors.password[0]}
                </p>
              )}
            </div>

            <Button className="mt-1" type="submit" disabled={pending}>
              {pending ? "Sedang masuk…" : "Masuk"}
            </Button>
            <p className="min-h-6 text-sm text-red-700" role="status">{status}</p>
          </form>
        </div>
      </section>
    </main>
  );
}
