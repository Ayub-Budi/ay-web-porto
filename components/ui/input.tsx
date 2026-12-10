import type { ComponentProps } from "react";

export function Input({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <input
      {...props}
      className={`min-h-[50px] w-full rounded-[10px] border border-[#cbd2df] px-3.5 py-3 text-base placeholder:text-[#616d81] aria-invalid:border-red-700 ${className}`}
    />
  );
}
