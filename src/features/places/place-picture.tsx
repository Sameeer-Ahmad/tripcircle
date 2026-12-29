import { cn } from "@/lib/cn";
import { getKindLook } from "@/lib/place-kinds";

type PlacePictureProps = { kind: string; className?: string };

export function PlacePicture({ kind, className }: PlacePictureProps) {
  const { icon: Icon, color } = getKindLook(kind);

  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn("grid shrink-0 place-items-center text-white", className)}
    >
      <Icon className="size-6" strokeWidth={1.75} />
    </span>
  );
}
