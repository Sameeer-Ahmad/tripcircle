-- CreateTable
CREATE TABLE "FreeDay" (
    "tripId" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "day" DATE NOT NULL,

    CONSTRAINT "FreeDay_pkey" PRIMARY KEY ("tripId","userId","day")
);

-- AddForeignKey
ALTER TABLE "FreeDay" ADD CONSTRAINT "FreeDay_tripId_userId_fkey" FOREIGN KEY ("tripId", "userId") REFERENCES "TripMember"("tripId", "userId") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "FreeDay" ENABLE ROW LEVEL SECURITY;
