-- CreateTable
CREATE TABLE "Invite" (
    "token" UUID NOT NULL,
    "tripId" UUID NOT NULL,
    "role" "Role" NOT NULL,

    CONSTRAINT "Invite_pkey" PRIMARY KEY ("token")
);

-- CreateIndex
CREATE UNIQUE INDEX "Invite_tripId_role_key" ON "Invite"("tripId", "role");

-- AddForeignKey
ALTER TABLE "Invite" ADD CONSTRAINT "Invite_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

INSERT INTO "Invite" ("token", "tripId", "role")
SELECT gen_random_uuid(), "Trip"."id", "FriendRole"."role"
FROM "Trip"
CROSS JOIN (VALUES ('HELPER'::"Role"), ('VIEWER'::"Role")) AS "FriendRole" ("role");

ALTER TABLE "Invite" ENABLE ROW LEVEL SECURITY;
