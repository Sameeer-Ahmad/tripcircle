import Image from "next/image";
import { getPhotoDayName } from "@/lib/photos";

type TripPhotoProps = {
  photo: { id: string; dayNumber: number };
  className?: string;
};

export function TripPhoto({ photo, className }: TripPhotoProps) {
  return (
    <Image
      unoptimized
      src={`/api/photos/${photo.id}`}
      alt={`Photo, ${getPhotoDayName(photo.dayNumber)}`}
      width={600}
      height={600}
      className={className}
    />
  );
}
