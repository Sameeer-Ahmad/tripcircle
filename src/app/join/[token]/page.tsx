import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getButtonClass } from "@/components/ui/button";
import { PhotoStub } from "@/components/ui/photo-stub";
import { Skeleton } from "@/components/ui/skeleton";
import { LoginChoice } from "@/features/auth/login-choice";
import { PublicHeader } from "@/features/auth/public-header";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import {
  getInvitation,
  type Invitation,
} from "@/features/friends/invite-queries";
import { JoinButton } from "@/features/friends/join-button";
import { joinNames } from "@/lib/people";
import { friendRoles } from "@/lib/roles";

export const metadata: Metadata = {
  title: "Join a trip | TripCircle",
  robots: { index: false },
};

type JoinPageProps = PageProps<"/join/[token]">;

export default function JoinPage({ params }: JoinPageProps) {
  return (
    <div className="flex min-h-dvh flex-col">
      <PublicHeader />
      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 pt-2 pb-10 sm:px-6">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <JoinDetails params={params} />
        </Suspense>
      </main>
    </div>
  );
}

async function JoinDetails({ params }: Pick<JoinPageProps, "params">) {
  const { token } = await params;
  const invitation = await getInvitation(token);

  if (!invitation) return <OldLink />;
  if (invitation.isInTrip) redirect(`/trips/${invitation.tripId}`);
  return <InvitationCard invitation={invitation} />;
}

function InvitationCard({ invitation }: { invitation: Invitation }) {
  const { token, tripId, cover, tripName, dates, friends, role } = invitation;
  const names = joinNames(friends.map(({ name }) => name));

  return (
    <div className="ticket-down lg:ticket flex flex-col rounded-3xl bg-white [--tear:14rem] lg:min-h-108 lg:flex-row lg:[--tear:calc(100%-22rem)]">
      <PhotoStub
        src={cover}
        sizes="(min-width: 1024px) 700px, 100vw"
        priority
        className="h-56 lg:h-auto lg:w-96"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-5 p-6 sm:p-9">
        <div>
          <p className="text-action text-lg font-bold">
            You&apos;re invited to
          </p>
          <h1 className="font-heading mt-2 text-5xl leading-[0.95] font-extrabold wrap-anywhere md:text-6xl">
            {tripName}
          </h1>
          <p className="mt-3 text-lg font-semibold">{dates}</p>
        </div>
        <div className="flex items-center gap-3">
          <FriendAvatars friends={friends} />
          <p className="min-w-0 wrap-anywhere">
            {names} {friends.length === 1 ? "is" : "are"} going
          </p>
        </div>
        <p className="bg-panel rounded-2xl p-4">
          <span className="font-bold">{friendRoles[role].label}:</span>{" "}
          {friendRoles[role].description}
        </p>
      </div>
      <div className="bg-action border-sun flex flex-col justify-center border-dashed p-6 text-white max-lg:border-t-3 lg:w-88 lg:border-l-3 lg:p-9">
        {invitation.isLoggedIn ? (
          <JoinButton token={token} tripId={tripId} />
        ) : (
          <LoginChoice
            reason="Create a free account to join. Then you see the whole plan."
            nextPath={`/join/${token}`}
          />
        )}
      </div>
    </div>
  );
}

function OldLink() {
  return (
    <div className="grid max-w-lg gap-4 rounded-3xl bg-white p-7">
      <h1 className="font-heading text-4xl leading-none font-extrabold">
        This link doesn&apos;t work any more
      </h1>
      <p className="text-muted">
        The owner may have made a new one. Ask your friend to send you the link
        again.
      </p>
      <Link href="/" className={getButtonClass("outline")}>
        Go to TripCircle
      </Link>
    </div>
  );
}
