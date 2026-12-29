import { cn } from "@/lib/cn";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "bg-ink/8 rounded-3xl motion-safe:animate-pulse",
        className,
      )}
    />
  );
}
