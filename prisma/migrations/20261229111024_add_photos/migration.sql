-- AlterTable
ALTER TABLE "Place" ADD COLUMN     "nextPhotoSearch" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "photoUrl" TEXT;

-- CreateTable
CREATE TABLE "PlacePhoto" (
    "url" TEXT NOT NULL,
    "page" TEXT NOT NULL,
    "author" TEXT NOT NULL,
    "license" TEXT NOT NULL,
    "licenseUrl" TEXT,

    CONSTRAINT "PlacePhoto_pkey" PRIMARY KEY ("url")
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" UUID NOT NULL,
    "tripId" UUID NOT NULL,
    "path" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "takenAt" TIMESTAMP(3),
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "addedById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Photo_tripId_idx" ON "Photo"("tripId");

-- AddForeignKey
ALTER TABLE "Place" ADD CONSTRAINT "Place_photoUrl_fkey" FOREIGN KEY ("photoUrl") REFERENCES "PlacePhoto"("url") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Photo" ADD CONSTRAINT "Photo_addedById_fkey" FOREIGN KEY ("addedById") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PlacePhoto" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Photo" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF to_regclass('storage.buckets') IS NOT NULL THEN
    INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    VALUES ('photos', 'photos', false, 3145728, ARRAY['image/jpeg'])
    ON CONFLICT (id) DO NOTHING;
  END IF;
END $$;
