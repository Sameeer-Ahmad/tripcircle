import type { LucideIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

type IconButtonProps = ComponentProps<"button"> & {
  label: string;
  icon: LucideIcon;
};

export function IconButton({
  label,
  icon: Icon,
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        "text-muted hover:bg-ink/5 hover:text-ink inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition",
        className,
      )}
      {...props}
    >
      <Icon className="size-5" aria-hidden />
    </button>
  );
}
