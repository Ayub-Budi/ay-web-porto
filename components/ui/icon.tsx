import type { ComponentProps } from "react";

type IconProps = ComponentProps<"i"> & { name: string };

export function Icon({ name, className = "", ...props }: IconProps) {
  return <i {...props} aria-hidden="true" className={`ri-${name} ${className}`} />;
}
