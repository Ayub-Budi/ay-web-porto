import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  variant?: "primary" | "text";
};

const variants = {
  primary: "min-h-[50px] rounded-[10px] bg-admin-accent px-3.5 text-white hover:bg-admin-accent-hover",
  text: "rounded-md px-2.5 text-[0.8125rem] text-admin-accent",
};

export function Button({
  className = "",
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      className={`cursor-pointer font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    />
  );
}
