import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getPublicTrip } from "@/features/public-trips/public-queries";

export const alt = "A trip plan on TripCircle";
export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

type ShareImageProps = { params: Promise<{ tripId: string }> };

const defaultCover = "/photos/covers/lake.jpg";

async function loadPicture(path: string): Promise<Buffer> {
  if (path.startsWith("/"))
    return readFile(join(process.cwd(), "public", path));

  const response = await fetch(path).catch(() => null);
  if (!response?.ok) return loadPicture(defaultCover);
  return Buffer.from(await response.arrayBuffer());
}

export default async function ShareImage({ params }: ShareImageProps) {
  const { tripId } = await params;
  const trip = await getPublicTrip(tripId);
  const picture = await loadPicture(trip?.plan.cover ?? defaultCover);

  const image = new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 48,
        backgroundColor: "#ffc845",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 560,
          padding: 48,
          borderRadius: "36px 0 0 36px",
          backgroundColor: "#d63a1e",
          color: "white",
        }}
      >
        <div
          style={{
            fontSize: 76,
            fontWeight: 700,
            lineHeight: 1.05,
            lineClamp: 4,
          }}
        >
          {trip?.plan.name ?? "TripCircle"}
        </div>
        <div style={{ fontSize: 34 }}>
          {trip
            ? `${trip.summary} on TripCircle`
            : "Plan a trip with your friends"}
        </div>
      </div>
      <img
        src={`data:image/jpeg;base64,${picture.toString("base64")}`}
        alt=""
        width={544}
        height={534}
        style={{ objectFit: "cover", borderRadius: "0 36px 36px 0" }}
      />
      {[24, 558].map((top) => (
        <div
          key={top}
          style={{
            position: "absolute",
            top,
            left: 584,
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: "#ffc845",
          }}
        />
      ))}
    </div>,
    size,
  );

  const jpeg = await sharp(await image.arrayBuffer())
    .jpeg({ quality: 80 })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": contentType },
  });
}
