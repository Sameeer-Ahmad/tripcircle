import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary: "bg-action text-white enabled:hover:bg-danger",
  sun: "bg-sun text-ink hover:bg-sun/90",
  dark: "bg-ink text-white enabled:hover:bg-ink/90",
  light: "bg-white text-ink hover:bg-white/90",
  outline: "border-2 border-current enabled:hover:bg-ink/5",
};

export type ButtonVariant = keyof typeof variants;

export function getButtonClass(variant: ButtonVariant = "primary") {
  return cn(
    "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full px-6 font-bold transition disabled:cursor-not-allowed disabled:opacity-60",
    variants[variant],
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: ButtonVariant };

export function Button({
  variant,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(getButtonClass(variant), className)}
      {...props}
    />
  );
}
