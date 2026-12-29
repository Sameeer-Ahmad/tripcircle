-- AlterTable
ALTER TABLE "Photo" ADD COLUMN     "isPublic" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "Trip" ADD COLUMN     "about" TEXT,
ADD COLUMN     "cover" TEXT,
ADD COLUMN     "isInExplore" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "isPublic" BOOLEAN NOT NULL DEFAULT false;
