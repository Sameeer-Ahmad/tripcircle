import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { getKindLook } from "@/lib/place-kinds";

type PlacePictureProps = {
  place: { kind: string; photo?: { url: string } | null };
  size?: "small" | "large";
  className?: string;
};

export function PlacePicture({
  place,
  size = "small",
  className,
}: PlacePictureProps) {
  const { icon: Icon, color } = getKindLook(place.kind);
  const isLarge = size === "large";

  if (place.photo)
    return (
      <Photo
        src={place.photo.url}
        alt=""
        width={isLarge ? 600 : 160}
        height={isLarge ? 450 : 120}
        draggable={false}
        style={{ backgroundColor: color }}
        className={cn("shrink-0 object-cover", className)}
      />
    );

  return (
    <span
      aria-hidden
      style={{ backgroundColor: color }}
      className={cn("grid shrink-0 place-items-center text-white", className)}
    >
      <Icon className={isLarge ? "size-12" : "size-6"} strokeWidth={1.75} />
    </span>
  );
}
