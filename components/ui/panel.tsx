import type { ComponentProps } from "react";

export function Panel({ className = "", ...props }: ComponentProps<"section">) {
  return (
    <section
      {...props}
      className={`min-w-0 rounded-2xl border border-slate-200/90 bg-white ${className}`}
    />
  );
}
