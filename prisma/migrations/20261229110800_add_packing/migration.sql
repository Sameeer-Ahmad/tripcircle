-- CreateTable
CREATE TABLE "PackingItem" (
    "id" UUID NOT NULL,
    "tripId" UUID NOT NULL,
    "text" TEXT NOT NULL,
    "broughtById" UUID,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackingItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackingTick" (
    "itemId" UUID NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "PackingTick_pkey" PRIMARY KEY ("itemId","userId")
);

-- CreateIndex
CREATE INDEX "PackingItem_tripId_idx" ON "PackingItem"("tripId");

-- AddForeignKey
ALTER TABLE "PackingItem" ADD CONSTRAINT "PackingItem_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackingItem" ADD CONSTRAINT "PackingItem_broughtById_fkey" FOREIGN KEY ("broughtById") REFERENCES "Person"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackingTick" ADD CONSTRAINT "PackingTick_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "PackingItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackingTick" ADD CONSTRAINT "PackingTick_userId_fkey" FOREIGN KEY ("userId") REFERENCES "Person"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "PackingItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "PackingTick" ENABLE ROW LEVEL SECURITY;
