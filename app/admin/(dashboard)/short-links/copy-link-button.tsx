"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyLinkButton({ slug }: { slug: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(`/${slug}`, window.location.origin).href);
      setMessage("Disalin");
    } catch {
      setMessage("Gagal menyalin");
    }
  }

  return (
    <Button type="button" variant="text" className="shrink-0 py-2 hover:bg-indigo-50" onClick={copy}>
      <span aria-live="polite">{message || "Salin"}</span>
      <span className="sr-only"> /{slug}</span>
    </Button>
  );
}
