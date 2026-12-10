"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { ShortLink } from "@/infrastructure/short-links";
import { saveShortLink, type ShortLinkFormState } from "./actions";

export function LinkModal({
  link,
  onClose,
  onSaved,
}: {
  link: ShortLink | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const [state, action, pending] = useActionState<ShortLinkFormState, FormData>(async (_, formData) => {
    const result = await saveShortLink(link?.id ?? null, formData);
    if (result.saved) onSaved(link ? "Perubahan short link disimpan." : "Short link berhasil dibuat.");
    return result;
  }, {});

  const slugError = state.errors?.slug?.[0];
  const destinationError = state.errors?.destination?.[0];

  return (
    <Modal title={link ? "Edit short link" : "Buat short link"} onClose={onClose} busy={pending}>
      <form action={action} className="grid gap-5 p-5 sm:p-6">
        <fieldset disabled={pending} className="grid min-w-0 gap-5">
          <div className="grid gap-2">
            <label htmlFor="link-slug" className="text-sm font-semibold">Slug</label>
            <Input
              id="link-slug"
              name="slug"
              defaultValue={link?.slug ?? state.values?.slug}
              placeholder="contoh: cv"
              aria-describedby={slugError ? "link-slug-error" : "link-slug-hint"}
              aria-invalid={Boolean(slugError)}
              maxLength={64}
              autoCapitalize="none"
              spellCheck={false}
              readOnly={Boolean(link)}
              className={link ? "bg-slate-50 text-admin-muted" : undefined}
              required
            />
            {slugError
              ? <p id="link-slug-error" role="alert" className="text-sm text-red-700">{slugError}</p>
              : <p id="link-slug-hint" className="text-sm text-admin-muted">
                {link ? "Alamat publik tetap memakai slug ini." : "Slug akan menjadi bagian akhir tautan, misalnya domain/cv."}
              </p>}
          </div>
          <div className="grid gap-2">
            <label htmlFor="link-destination" className="text-sm font-semibold">URL tujuan</label>
            <Input
              id="link-destination"
              name="destination"
              type="url"
              defaultValue={state.values?.destination ?? link?.target_url}
              placeholder="https://contoh.com/halaman"
              aria-describedby={destinationError ? "link-destination-error" : undefined}
              aria-invalid={Boolean(destinationError)}
              maxLength={2048}
              required
            />
            {destinationError && <p id="link-destination-error" role="alert" className="text-sm text-red-700">{destinationError}</p>}
          </div>
          {link && (
            <label className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm">
              <input name="active" type="checkbox" defaultChecked={state.values?.active ?? link.active} className="mt-0.5 size-4 accent-admin-accent" />
              <span>
                <span className="block font-semibold">Aktifkan tautan</span>
                <span className="mt-0.5 block text-admin-muted">Pengunjung dapat membuka tautan saat statusnya aktif.</span>
              </span>
            </label>
          )}
        </fieldset>
        {state.message && <p role="alert" className="text-sm text-red-700">{state.message}</p>}
        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
          <Button variant="text" disabled={pending} className="px-4 py-2.5 hover:bg-indigo-50" onClick={onClose}>Batal</Button>
          <Button type="submit" disabled={pending} className="min-h-10!">
            {pending ? "Menyimpan…" : link ? "Simpan perubahan" : "Buat short link"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
