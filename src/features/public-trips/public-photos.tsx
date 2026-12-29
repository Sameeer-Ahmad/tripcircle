import { getPublicPhotos } from "@/features/album/photo-queries";
import { TripPhoto } from "@/features/album/trip-photo";

export async function PublicPhotos({ tripId }: { tripId: string }) {
  const photos = await getPublicPhotos(tripId);
  if (!photos.length) return null;

  return (
    <section className="grid grid-cols-1 gap-6">
      <h2 className="font-heading text-4xl leading-none font-extrabold md:text-5xl">
        Photos from the trip
      </h2>
      <ul className="grid grid-cols-2 gap-2 md:grid-cols-4">
        {photos.map((photo) => (
          <li key={photo.id}>
            <TripPhoto
              photo={photo}
              className="bg-panel aspect-square w-full rounded-xl object-cover"
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
